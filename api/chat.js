// POST /api/chat  ->  { ok, text, model, provider }
//
// Serverless endpoint for the DTU assistant. The model key lives in Vercel
// environment variables (GEMINI_API_KEY, optionally GROQ_API_KEY) and never
// reaches the browser.
import { systemInstruction, UNIVERSITY_FACTS, APP_FACTS } from './_knowledge.js';
import { UNIVERSITIES_FACTS } from './_universities.js';
import { retrievalBlock, retrievalBlockMulti, detectUniversity, hasEntity, isGeneralScope, questionParts, classify, normalize } from './_retrieval.js';
import { logGap, coverageState } from './_gaps.js';

const MAX_MESSAGE_CHARS = 4000;
const MAX_HISTORY_MESSAGES = 10;
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.6-flash'];
const GROQ_MODEL = 'llama-3.1-8b-instant';

// Best-effort per-instance throttle. Serverless instances are recycled, so this
// only stops a single client from hammering one warm instance.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 30;
const hits = new Map();

function throttled(ip) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    if (hits.size > 5000) hits.clear();
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX;
}

function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((m) => m && typeof m.content === 'string' && m.content.trim())
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, MAX_MESSAGE_CHARS) }],
    }));
}

async function callGemini({ apiKey, models, instruction, history, message }) {
  const contents = [...history, { role: 'user', parts: [{ text: message }] }];
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: instruction }] },
    contents,
    generationConfig: { temperature: 0.6, maxOutputTokens: 1200, topP: 0.95 },
  });

  let lastError = 'gemini_unavailable';
  let sawRateLimit = false;
  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body,
          signal: controller.signal,
        }
      );
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const status = data?.error?.status || '';
        const msg = data?.error?.message || `HTTP ${res.status}`;
        lastError = `${model}: ${msg}`;
        // Model not available on this key/tier -> try the next one.
        if (res.status === 404 || /NOT_FOUND|not found|not supported/i.test(msg)) continue;
        if (res.status === 400 && /API key/i.test(msg)) return { error: 'bad_key', detail: msg };
        // Rate limited on this model: remember it and try the next one.
        if (res.status === 429) { sawRateLimit = true; continue; }
        if (res.status === 401 || res.status === 403) return { error: 'bad_key', detail: msg };
        continue;
      }

      const blockReason = data?.promptFeedback?.blockReason;
      if (blockReason) return { error: 'blocked', detail: blockReason };

      const text = (data?.candidates?.[0]?.content?.parts || [])
        .filter((p) => p && p.text && p.thought !== true)
        .map((p) => p.text)
        .join('')
        .trim();

      if (!text) {
        lastError = `${model}: empty response`;
        continue;
      }
      return { text, model, provider: 'gemini' };
    } catch (err) {
      lastError = `${model}: ${err?.name === 'AbortError' ? 'timeout' : String(err)}`;
    } finally {
      clearTimeout(timer);
    }
  }
  return { error: sawRateLimit ? 'rate_limited' : 'upstream', detail: lastError };
}

async function callGroq({ apiKey, instruction, history, message }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.6,
        max_tokens: 900,
        messages: [
          { role: 'system', content: instruction },
          ...history.map((m) => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.parts[0].text })),
          { role: 'user', content: message },
        ],
      }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      if (res.status === 401 || res.status === 403) return { error: 'bad_key', detail: msg };
      if (res.status === 429) return { error: 'rate_limited', detail: msg };
      return { error: 'upstream', detail: msg };
    }
    const text = data?.choices?.[0]?.message?.content?.trim();
    return text ? { text, model: GROQ_MODEL, provider: 'groq' } : { error: 'upstream', detail: 'empty response' };
  } catch (err) {
    return { error: 'upstream', detail: err?.name === 'AbortError' ? 'timeout' : String(err) };
  } finally {
    clearTimeout(timer);
  }
}

const FAILURE_TEXT = {
  bad_key: 'مفتاح الـ AI مش مقبول. صاحب التطبيق لازم يتأكد من GEMINI_API_KEY في إعدادات Vercel.',
  rate_limited: 'الأسئلة كتير دلوقتي والخدمة مشغولة شوية. استنى دقيقة وجرب تاني.',
  blocked: 'مش قادر أرد على السؤال ده. جرّب تعيد صياغته.',
  upstream: 'مش قادر أوصل لموديل الذكاء الاصطناعي دلوقتي. جرب تاني بعد شوية.',
  no_key: 'المساعد لسه مش متظبط: مفتاح GEMINI_API_KEY مش مضاف في إعدادات Vercel.',
  server: 'حصل خطأ عندي. جرب تاني بعد شوية.',
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ ok: false, code: 'method_not_allowed', message: 'استخدم POST.' });
  }

  const ip =
    (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  if (throttled(ip)) {
    return res.status(429).json({ ok: false, code: 'rate_limited', message: FAILURE_TEXT.rate_limited });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, code: 'bad_request', message: 'الطلب مش مفهوم.' });
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return res.status(400).json({ ok: false, code: 'bad_request', message: 'اكتب سؤالك الأول.' });
  }
  if (message.length > MAX_MESSAGE_CHARS) {
    return res.status(400).json({
      ok: false,
      code: 'too_long',
      message: 'الرسالة طويلة شوية. ابعتها على أجزاء عشان أركز معاك.',
    });
  }

  const history = cleanHistory(body.history);

  // سياق الطالب: لو سمّى جامعة في أي رسالة سابقة، نفضل فاكرينها بدل ما نسأله تاني.
  const historyText = Array.isArray(body.history)
    ? body.history
        .filter((m) => m && m.role === 'user' && typeof m.content === 'string')
        .slice(-6)
        .map((m) => m.content)
        .join(' ')
    : '';
  // الجامعة اللي الطالب بيدرس فيها (التطبيق لجامعة الدلتا) بتتحسب سياق،
  // فسؤال زي «المصاريف كام؟» يجاوب على جامعته بدل ما يسأله يحدد جامعة.
  const profileUniversity = typeof body.university === 'string' ? body.university.trim().toLowerCase() : '';
  const universityHint =
    detectUniversity(message) || profileUniversity || detectUniversity(historyText) || null;
  const parts = questionParts(message);
  const retrieval = parts.length >= 2
    ? retrievalBlockMulti(parts, { university: universityHint })
    : retrievalBlock(message, { university: universityHint });
  const retrieved = retrieval.block;

  // سؤال عام من غير جامعة ولا برنامج ولا فرقة، والإجابة بتختلف حسب الجامعة:
  // بنسأل سؤال توضيحي واحد بدل ما نجاوب على واحدة بالتخمين.
  const distinctUnis = new Set((retrieval.chunks || []).filter((c) => c.uni).map((c) => c.uni));
  const cls = classify(message);
  // المواضيع اللي إجابتها واحدة مهما كانت الجامعة: ما ينفعش نسأل عن جامعة فيها.
  const genericTopic = /(مواصلات|نقل|سكن|مدن جامعيه|غياب|معامل|ورش|مواعيد|اعلان|اعلانات|السنه الجايه|تنسيق|تكميلي|جلوس|درجاتي|جداول)/;
  const topChunk = (retrieval.chunks || [])[0];
  const topIsUniSpecific = Boolean(topChunk && topChunk.uni);
  const needsClarify =
    !universityHint &&
    !hasEntity(message) &&
    !isGeneralScope(message) &&
    !genericTopic.test(normalize(message)) &&
    distinctUnis.size >= 2 &&
    (topIsUniSpecific || cls.main === 'money');

  if (needsClarify) {
    const clarifyText =
      'تحب أجاوبك عن أنهي جامعة؟ اكتب اسم الجامعة (مثلًا الدلتا، بني سويف، السويدي، ساكسوني) أو قول «الحكومية» لو تقصد الجامعات الحكومية كلها.';
    return res.status(200).json({
      ok: true,
      text: clarifyText,
      model: 'clarify',
      provider: 'rule',
      debug: {
        university: null,
        state: 'clarify',
        retrieved: (retrieval.matched || []).map((c) => ({ id: c.id, score: c.score })),
        chunkNumbers: [],
      },
    });
  }
  const instruction = systemInstruction({
    mode: typeof body.mode === 'string' ? body.mode : 'chat',
    subject: typeof body.subject === 'string' ? body.subject.slice(0, 60) : 'عام',
    lang: body.lang === 'en' ? 'en' : 'ar',
    calculation: body.calculation && typeof body.calculation === 'object' ? body.calculation : undefined,
    retrieved,
    studentUniversity: universityHint === 'delta' ? 'جامعة الدلتا التكنولوجية' : '',
  });

  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const groqKey = (process.env.GROQ_API_KEY || '').trim();

  if (!geminiKey && !groqKey) {
    return res.status(503).json({ ok: false, code: 'no_key', message: FAILURE_TEXT.no_key });
  }

  let result = null;
  if (geminiKey) {
    const models = (process.env.GEMINI_MODEL || '').trim()
      ? [process.env.GEMINI_MODEL.trim(), ...GEMINI_MODELS]
      : GEMINI_MODELS;
    result = await callGemini({ apiKey: geminiKey, models, instruction, history, message });
    // إعادة محاولة واحدة قبل ما نعتبر الرد فاضي، وكذلك لو الرد طلع مقطوع
    // (بينتهي بنقطتين أو شرطة أو فقرة ناقصة): الطالب ما يستقبلش فقاعة فاضية.
    const truncated = (text) => /[:\-،]$/.test(String(text || '').trim()) || String(text || '').trim().length < 25;
    if ((result.error && result.error !== 'bad_key' && result.error !== 'blocked') || (!result.error && truncated(result.text))) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const retry = await callGemini({ apiKey: geminiKey, models, instruction, history, message });
      if (!retry.error && !truncated(retry.text)) result = retry;
      else if (result.error) result = retry;
    }
  }

  // Gemini failed (rate limited, down, bad key) and a Groq key exists: use Groq.
  if ((!result || result.error) && groqKey) {
    if (result && result.error) {
      console.error('[api/chat] gemini failed, falling back to groq:', result.error, result.detail);
    }
    const groqResult = await callGroq({ apiKey: groqKey, instruction, history, message });
    if (!groqResult.error || !result) result = groqResult;
  }

  if (result.error) {
    const status = result.error === 'bad_key' ? 502 : result.error === 'rate_limited' ? 429 : 502;
    // Detail is logged for the owner, never sent to the student.
    console.error('[api/chat]', result.error, result.detail);
    return res.status(status).json({
      ok: false,
      code: result.error,
      message: FAILURE_TEXT[result.error] || FAILURE_TEXT.server,
    });
  }

  let answerText = String(result.text || '').trim();

  // سؤال فيه أكتر من مطلب: لو جزء منه مش متغطي، بنقولها صريح بدل ما نسيبها.
  if (parts.length >= 2) {
    const missing = parts.filter((part) => !addressesPart(answerText, part));
    if (missing.length) {
      answerText += `\n\nمش عندي معلومة موثقة عن: ${missing.join(' — ')}.`;
    }
  }

  // المصدر بيتضاف من بيانات القطعة نفسها، مش سايبينه لاجتهاد الموديل.
  const state = coverageState({ retrieved: retrieval.matched || [], answer: answerText });
  if (state === 'covered' && retrieval.chunks?.length && !/المصدر\s*:/.test(answerText)) {
    const source = String(retrieval.chunks[0].source || '').split('(')[0].trim();
    if (source) answerText += `\n\nالمصدر: ${source}`;
  }
  result = { ...result, text: answerText };
  const payload = { ok: true, text: result.text, model: result.model, provider: result.provider };

  if (body.debug === true) {
    payload.debug = {
      university: retrieval.university,
      state,
      retrieved: (retrieval.matched || []).map((c) => ({ id: c.id, score: c.score })),
      chunkNumbers: numbersIn((retrieval.chunks || []).map((c) => `${c.title} ${c.text}`).join(' ')),
      factNumbers: numbersIn(`${UNIVERSITY_FACTS} ${UNIVERSITIES_FACTS} ${APP_FACTS}`),
    };
  }

  res.status(200).json(payload);

  // بعد ما الرد اتبعت: تسجيل السؤال، مغطّى أو فجوة، عشان لوحة الأدمن تشوف
  // الطالب بيسأل في إيه فعلاً. أي خطأ هنا مش بيأثر على الطالب.
  logGap({
    question: message,
    answer: result.text,
    retrieved: retrieval.matched || [],
    university: retrieval.university,
    state,
  }).catch(() => {});
  return;
}

// هل الإجابة بتتكلم عن الجزء ده من السؤال؟
function addressesPart(answer, part) {
  const answerTokens = new Set(normalize(answer).split(/\s+/).filter((t) => t.length >= 4));
  return normalize(part)
    .split(/\s+/)
    .filter((t) => t.length >= 4)
    .some((t) => answerTokens.has(t));
}

// أرقام الإجابة (عربي أو إنجليزي) عشان نقيس مدى ارتكازها على المقتطفات.
function numbersIn(text) {
  const western = String(text || '')
    .replace(/[\u0660-\u0669]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\u06F0-\u06F9]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/,/g, '');
  return [...new Set(western.match(/\d+(?:\.\d+)?/g) || [])];
}
