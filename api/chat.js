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
/* موديلات Groq النصية المتاحة حاليًا، بالترتيب. llama-3.1-8b اتشال من الحساب
   فبقى آخر الخيارات بدل ما يكون الوحيد. */
const GROQ_TEXT_MODELS = (process.env.GROQ_TEXT_MODELS || 'openai/gpt-oss-120b,openai/gpt-oss-20b,qwen/qwen3.8-27b,llama-3.1-8b-instant')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);
// قراءة الملفات بتمشي على Groq بس (مش Gemini): شروط Groq ما بتستخدمش المدخلات
// في تدريب الموديلات، وده اللي يهمنا في ملفات الطلبة.
const GROQ_VISION_MODELS = (process.env.GROQ_VISION_MODEL || 'qwen/qwen3.8-27b')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);
const MAX_FILE_TEXT_CHARS = 16000;
const MAX_IMAGES = 3;
const IMAGE_DATA_URL = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;

// Best-effort per-instance throttle. Serverless instances are recycled, so this
// only stops a single client from hammering one warm instance.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 30;
const hits = new Map();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
  let lastError = 'upstream';
  let sawRateLimit = false;

  for (const model of GROQ_TEXT_MODELS) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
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
        if (res.status === 429 || res.status >= 500) {
          sawRateLimit = res.status === 429;
          lastError = `${model}: HTTP ${res.status} ${msg}`;
          if (attempt < 2) {
            await sleep(1200 * (attempt + 1) * 2);
            continue;
          }
          continue;
        }
        /* موديل مش موجود أو مقفول: نجرب اللي بعده */
        lastError = `${model}: ${msg}`;
        continue;
      }
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (!text) {
        lastError = `${model}: empty response`;
        continue;
      }
      return { text, model, provider: 'groq' };
    } catch (err) {
      lastError = `${model}: ${err?.name === 'AbortError' ? 'timeout' : String(err)}`;
      if (attempt < 2) {
        await sleep(1200 * (attempt + 1) * 2);
        continue;
      }
    } finally {
      clearTimeout(timer);
    }
    }
  }

  return { error: sawRateLimit ? 'rate_limited' : 'upstream', detail: lastError };
}

async function callGroqVision({ apiKey, instruction, history, message, images }) {
  let lastError = 'upstream';
  let sawRateLimit = false;
  let sawMissingModel = false;
  for (const visionModel of GROQ_VISION_MODELS) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: visionModel,
        temperature: 0.4,
        max_tokens: 1200,
        messages: [
          { role: 'system', content: instruction },
          ...history.map((m) => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.parts[0].text })),
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text:
                  message ||
                  'اشرح اللي في الصورة دي بالعربي المصري وبساطة، ولو فيها كلام أو رسمة قوللي هي بتقول إيه.',
              },
              ...images.map((url) => ({ type: 'image_url', image_url: { url } })),
            ],
          },
        ],
      }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.error?.message || `HTTP ${res.status}`;
      if (res.status === 401 || res.status === 403) return { error: 'bad_key', detail: msg };
      if (res.status === 429 || res.status >= 500) {
        sawRateLimit = res.status === 429;
        lastError = `${visionModel}: HTTP ${res.status} ${msg}`;
        if (attempt < 2) {
          await sleep(1500 * (attempt + 1) * 2);
          continue;
        }
        continue;
      }
      lastError = `${visionModel}: ${msg}`;
      continue;
    }
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) {
      lastError = `${visionModel}: empty response`;
      continue;
    }
    return { text, model: visionModel, provider: 'groq' };
  } catch (err) {
    lastError = `${visionModel}: ${err?.name === 'AbortError' ? 'timeout' : String(err)}`;
    if (attempt < 2) {
      await sleep(1500 * (attempt + 1) * 2);
      continue;
    }
  } finally {
    clearTimeout(timer);
  }
  }
  }
  return {
    error: sawRateLimit ? 'rate_limited' : sawMissingModel ? 'no_vision' : 'upstream',
    detail: lastError,
  };
}

/* تعليمات مختصرة لسؤال الملف: التعليمات الكاملة فيها حقائق الجامعات والمقتطفات
   وبتاكل توكنز كتير، والخطة المجانية على موديل الرؤية سقفها 7000 توكن في الدقيقة. */
function fileInstructionFor(subject) {
  return `أنت حنكش 🤖، مساعد مذاكرة مصري لطلاب الفرقة التانية ميكاترونكس في DTU. اتكلم بالمصري بس، وبأسلوب بسيط ومباشر بدون إطالة. المادة: ${subject}.

المرفق في الرسالة دي هو المصدر الوحيد لأي سؤال عن محتواه: أي ملف أو صورة أو كلام عن ملف اتكلمنا عنه قبل كده مش دليل هنا، ومتستخدمش منه أي معلومة أو أسماء أو عناوين. لو المرفق مش فيه الإجابة، قول إنها مش موجودة فيه بدل ما تكملها من بره.

استثناء واحد: أسئلة عن التطبيق نفسه أو عن صاحبه أو عن الجامعة بتتجاوب من معلوماتك العادية، مش من المرفق.

اسم التطبيق اللي انت جواه: DTU. قول DTU بس، من غير وصف ولا اسم إنجليزي تاني.

صاحب التطبيق ومطوّره: مسلم إبراهيم سليمان، طالب بكالوريوس ميكاترونكس في جامعة الدلتا التكنولوجية، واللي بيكلمك هو هو. قول الاسم والصفة والجامعة بس، وما تضيفش تفاصيل عنه.

ممنوع تنهي الرد أو تحط في وسطه «صلّي على النبي ﷺ» أو أي تذكير ديني أو شعار أو دعاء — ده اتشال من الشات بقرار من صاحب التطبيق. ما تألفش قوانين أو أرقام أو مراجع. لو الصورة أو الصفحة مش واضحة، قول إنها مش واضحة بدل ما تخمّن.

عن الصور بالتحديد: اللي وصلك عدد واحد من الصور، ومافيش نسخ ولا قصّات ولا ترتيب. لو حسّيت إن نفس المحتوى متكرر أو الصورة متقسّمة أجزاء فوق بعض، ده تقسيم داخلي في المعالجة مش صور زيادة: اوصف الصورة مرة واحدة كوحدة واحدة، وما تقولش إن فيها أكتر من صورة أو نسختين أو «صور لنفس الشخص». وما تصفش أي جزء مش شايفه فعلاً. لو مش قادرت تشوف الصورة خالص، قول بصراحة إنك مش شايفها ومش هتخمّن. اكتب المعادلات نص عادي زي F = P × A، من غير LaTeX ولا علامات $. ساعد في التعلم مش الغش، ونبّه باختصار لأمان الكهرباء والضغط والماكينات.`;
}

/* بعض الردود بتيجي فيها معادلات LaTeX وبتظهر للطالب زي ما هي ($F = P \times A$).
   بنحوّلها لنص عادي مقروء قبل ما تتبعت. */
function plainMathRaw(text) {
  return String(text || '')
    .replace(/\$\$([\s\S]+?)\$\$/g, '$1')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/\\\(([\s\S]+?)\\\)/g, '$1')
    .replace(/\\\[/g, '')
    .replace(/\\\]/g, '')
    .replace(/\\times|\\cdot/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\approx/g, '≈')
    .replace(/\\leq?/g, '≤')
    .replace(/\\geq?/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\pi/g, 'π')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\\([a-zA-Z]+)/g, '$1')
    .replace(/[{}]/g, '')
    .trim();
}

/* الموديل بيفضل يسمي التطبيق باسم إنجليزي من عنده. الاسم اللي اتفق عليه: DTU.
   بنصلّحه في الرد نفسه، مش بنستنى الموديل يلتزم. */
function brandFix(text) {
  return String(text || '')
    .replace(/DTU\s*Learning\s*Hub/gi, 'DTU')
    .replace(/DTU\s*Learning/gi, 'DTU')
    .replace(/Learning\s*Hub/gi, 'DTU')
    .replace(/منصة\s+DTU/g, 'DTU')
    .replace(/DTU{2,}/g, 'DTU');
}

/* لو الموديل لزق سطر مصدر أو رقم مرجع برضه، بنشيله قبل ما الرد يوصل للطالب:
   لا «المصدر:»، ولا [1]، ولا لينك لوحده في آخر سطر. اللينك جوه جملة مفيدة
   (زي «المنصة الرسمية https://…») بيفضل لأنه إحالة للطالب مش مصدر للإجابة. */
function stripSources(text) {
  return String(text || '')
    .replace(/^[ \t]*\[[0-9]+\][ \t]*/gm, '')
    .replace(/[ \t]*[\(\[]\s*(?:المصدر|المصادر|Source|Sources)\s*:[^\)\]]*[\)\]]/gi, '')
    .replace(/^[ \t]*[-•*]?[ \t]*(?:المصدر|المصادر|Source|Sources)\s*:.*$/gim, '')
    /* اللينك لوحده في سطر بقى مقصود: لما حنكش يوجّه الطالب لحاجة، اللينك
       بيدخل في الرسالة نفسها. اللي بيتشال هو سطر المصدر بس، فوق. */
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* لو الموديل كتب سطر «صلّي على النبي ﷺ» برضه (بيشوفه في الرسايل القديمة)،
   بنشيله من الرد. الشخصية في الرئيسية ليها تذكيرها المستقل ومش بتتأثر بده. */
function stripSalah(text) {
  return String(text || '')
    .replace(/^[ \t]*[-•*]?[ \t]*صلّ?ي على النبي[^\n]*$/gim, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* الزعيق والهزار اللي بيلزقه في آخر رد معلومات: بيتشال من آخر الرد بس،
   وبمطابقات ضيقة. ده مش جزء من الإجابة، واتكرر معاه كتير إنه بيتضايق منه. */
const NAG_PATTERNS = [
  /امتحانك قرب/,
  /ذاكر شوية/,
  /يا عم بطل لعب/,
  /بطل لعب بقا/,
  /قوم ذاكر/,
  /سيب الموبايل/,
  /يعني إيه ده\s*[؟?!]*\s*$/,
];

function stripNagging(text) {
  const lines = String(text || '').split('\n');
  while (lines.length) {
    const last = lines[lines.length - 1].trim();
    if (!last) { lines.pop(); continue; }
    if (NAG_PATTERNS.some((re) => re.test(last))) { lines.pop(); continue; }
    /* سطر إيموجي بس */
    if (/^[\p{Extended_Pictographic}\s\uFE0F\u200D]+$/u.test(last)) { lines.pop(); continue; }
    /* إيموجي ملزوق في آخر آخر سطر بعد إجابة معلومات */
    const trimmed = last.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+\s*$/u, '').trim();
    if (trimmed !== last && trimmed.length > 0) { lines[lines.length - 1] = trimmed; break; }
    break;
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function plainMath(text) {
  return stripNagging(stripSalah(stripSources(brandFix(plainMathRaw(text)))));
}

const FAILURE_TEXT = {
  bad_key: 'المساعد مش متظبط دلوقتي. جرب تاني بعد شوية.',
  rate_limited: 'محتاج لحظة واحدة بس. الأسئلة كتير دلوقتي، ابعت السؤال تاني بعد ثانيتين وهرد عليك على طول.',
  blocked: 'مش قادر أرد على السؤال ده. جرّب تعيد صياغته.',
  upstream: 'مش قادر أوصل للمساعد دلوقتي. جرب تاني بعد شوية.',
  no_key: 'المساعد لسه مش متظبط. جرب تاني بعد شوية.',
  server: 'حصل خطأ عندي. جرب تاني بعد شوية.',
  file: 'مش قادر أفتح الملف دلوقتي. جرب تاني بعد شوية.',
  no_vision: 'قراءة الملفات مش متظبطة على السيرفر لسه.',
  no_file_key: 'قراءة الملفات لسه مش متظبطة. جرب تاني بعد شوية.',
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
  /* المرفقات: صور (data URL بعد التصغير في المتصفح) ونص مستخرج من ملف في المتصفح.
     التكست الخام ما بيتبعتش للسيرفر أصلًا. */
  const images = Array.isArray(body.images)
    ? body.images.filter((url) => typeof url === 'string' && url.length < 4000000 && IMAGE_DATA_URL.test(url)).slice(0, MAX_IMAGES)
    : [];
  const fileText =
    typeof body.fileText === 'string' ? body.fileText.trim().slice(0, MAX_FILE_TEXT_CHARS) : '';
  if (!message && !images.length && !fileText) {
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
        domain: retrieval.domain || null,
        retrieved: (retrieval.matched || []).map((c) => ({ id: c.id, score: c.score })),
        chunkNumbers: [],
      },
    });
  }
  /* اسم الطالب بييجي من بروفايله في التطبيق. بيتنضّف هنا لأنه بيدخل جوه
     التعليمات: حروف ومسافات بس، وبحد أقصى ٣٠ حرف. */
  const studentName = typeof body.studentName === 'string'
    ? body.studentName.replace(/[^\p{L}\s'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 30)
    : '';

  const instruction = systemInstruction({
    mode: typeof body.mode === 'string' ? body.mode : 'chat',
    subject: typeof body.subject === 'string' ? body.subject.slice(0, 60) : 'عام',
    lang: body.lang === 'en' ? 'en' : 'ar',
    calculation: body.calculation && typeof body.calculation === 'object' ? body.calculation : undefined,
    retrieved,
    studentUniversity: universityHint === 'delta' ? 'جامعة الدلتا التكنولوجية' : '',
    studentName,
  });

  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const groqKey = (process.env.GROQ_API_KEY || '').trim();

  /* مسار الملفات: بيمشي على Groq بس. الصور لموديل الرؤية، ونص الـPDF/التكست
     لموديل نصي. مقصود إن محتوى ملفات الطلبة ما يوصلش لـ Gemini. */
  if (images.length || fileText) {
    if (!groqKey) {
      return res.status(503).json({ ok: false, code: 'no_file_key', message: FAILURE_TEXT.no_file_key });
    }
    /* سؤال الملف بيتجاوب من الملف بس: الهيستوري بيتمسح، والتعليمات بتقول صريح
       إن أي ملف أو صورة اتكلمنا عنها قبل كده مش دليل على الملف ده. */
    const fileInstruction = fileInstructionFor(
      typeof body.subject === 'string' ? body.subject.slice(0, 60) : 'عام'
    );
    const ask = message || (fileText ? 'لخّص الملف ده وقوللي أهم حاجة فيه بالعربي المصري.' : '');
    const composed = fileText ? `${ask}\n\nنص الملف المرفق:\n${fileText}` : ask;

    if (images.length) {
      const vision = await callGroqVision({
        apiKey: groqKey,
        instruction: fileInstruction,
        history: [],
        message: composed,
        images,
      });
      if (!vision.error) {
        return res.status(200).json({ ok: true, text: plainMath(vision.text), model: vision.model, provider: 'groq' });
      }
      console.error('[api/chat] vision failed:', vision.error, vision.detail);

      /* الطلب أكبر من سقف الخطة المجانية: بنعيد بأول صفحة بس بدل ما نرجع خطأ */
      if (images.length > 1 && /Request too large|ITPM|input tokens per minute/i.test(String(vision.detail || ''))) {
        const single = await callGroqVision({
          apiKey: groqKey,
          instruction: fileInstruction,
          history: [],
          message: composed,
          images: [images[0]],
        });
        if (!single.error) {
          return res.status(200).json({
            ok: true,
            text: `${plainMath(single.text)} (قريت أول صفحة بس، الملف أكبر من سعة الخطة في الطلب الواحد)`,
            model: single.model,
            provider: 'groq',
          });
        }
      }

      /* المرفق ما اتقراش: بنقولها صريحة بدل ما نجاوب من غير ما نبص للملف.
         rate limit بيرجع برسالة «الخدمة مشغولة» والعميل بيعرض «جرّب تاني». */
      const code = vision.error === 'no_vision' ? 'no_vision' : vision.error === 'rate_limited' ? 'rate_limited' : 'file';
      return res
        .status(vision.error === 'rate_limited' ? 429 : 502)
        .json({
          ok: false,
          code,
          message: FAILURE_TEXT[code] || FAILURE_TEXT.file,
          /* التشخيص: تفاصيل الفشل لما يكون الطلب debug */
          ...(body.debug === true ? { detail: String(vision.detail || '') } : {}),
        });
    }

    const textOnly = await callGroq({ apiKey: groqKey, instruction: fileInstruction, history: [], message: composed });
    if (textOnly.error) {
      return res
        .status(textOnly.error === 'rate_limited' ? 429 : 502)
        .json({ ok: false, code: textOnly.error, message: FAILURE_TEXT[textOnly.error] || FAILURE_TEXT.file });
    }
    return res.status(200).json({ ok: true, text: plainMath(textOnly.text), model: textOnly.model, provider: 'groq' });
  }

  if (!geminiKey && !groqKey) {
    return res.status(503).json({ ok: false, code: 'no_key', message: FAILURE_TEXT.no_key });
  }

  /* الترتيب: Groq الأول (مش بيدرّب على المدخلات)، وجوجل خطة تانية لو Groq وقع
     أو خد rate limit. نفس السؤال ونفس التعليمات، فالرد بيفضل صح. */
  let result = null;
  if (groqKey) {
    result = await callGroq({ apiKey: groqKey, instruction, history, message });
    if (result.error) {
      console.error('[api/chat] groq failed, trying gemini:', result.error, result.detail);
    }
  }

  if ((!result || result.error) && geminiKey) {
    const models = (process.env.GEMINI_MODEL || '').trim()
      ? [process.env.GEMINI_MODEL.trim(), ...GEMINI_MODELS]
      : GEMINI_MODELS;
    let geminiResult = await callGemini({ apiKey: geminiKey, models, instruction, history, message });
    // إعادة محاولة واحدة قبل ما نعتبر الرد فاضي، وكذلك لو الرد طلع مقطوع
    // (بينتهي بنقطتين أو شرطة أو فقرة ناقصة): الطالب ما يستقبلش فقاعة فاضية.
    const truncated = (text) => /[:\-،]$/.test(String(text || '').trim()) || String(text || '').trim().length < 25;
    if ((geminiResult.error && geminiResult.error !== 'bad_key' && geminiResult.error !== 'blocked') || (!geminiResult.error && truncated(geminiResult.text))) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const retry = await callGemini({ apiKey: geminiKey, models, instruction, history, message });
      if (!retry.error && !truncated(retry.text)) geminiResult = retry;
      else if (geminiResult.error) geminiResult = retry;
    }
    if (!geminiResult.error || !result) result = geminiResult;
  }

  /* لو المزود قال «أسئلة كتير»، بنستنى شوية ونجرب تاني مرتين قبل ما نستسلم:
     طالب قدام الامتحان مش المفروض يشوف حيطة بسبب حد استخدام لحظي. */
  if (result.error === 'rate_limited') {
    for (const waitMs of [1200, 2600]) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      const again = groqKey ? await callGroq({ apiKey: groqKey, instruction, history, message }) : null;
      if (again && !again.error) { result = again; break; }
      if ((!again || again.error) && geminiKey) {
        const models = (process.env.GEMINI_MODEL || '').trim()
          ? [process.env.GEMINI_MODEL.trim(), ...GEMINI_MODELS]
          : GEMINI_MODELS;
        const g = await callGemini({ apiKey: geminiKey, models, instruction, history, message });
        if (!g.error) { result = g; break; }
      }
    }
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

  let answerText = plainMath(String(result.text || '').trim());

  // سؤال فيه أكتر من مطلب: لو جزء منه مش متغطي، بنقولها صريح بدل ما نسيبها.
  /* السطر ده بيتحط بس لو الإجابة ماcoveredش ولا مطلب من مطالب السؤال. قبل
     كده كان بيتحط لو مطلب واحد ناقص، فطلع تناقض: إجابة بتقول «مكان التقديم
     في مقر الجامعة» وتقفل بـ«مش عندي معلومة موثقة عن: فين أقدم». */
  if (parts.length >= 2) {
    const missing = parts.filter((part) => !addressesPart(answerText, part));
    if (missing.length === parts.length) {
      answerText += `\n\nمش عندي معلومة موثقة عن: ${missing.join(' — ')}.`;
    }
  }

  /* الحكم على التغطية بيكون على اللي اتحط في البرومبت فعلاً (القطع)، مش على
     نتايج الترتيب: سؤال اتجاوب من قطع مسترجعة مايتسجلش فجوة. */
  const evidence = retrieval.chunks?.length ? retrieval.chunks : retrieval.matched || [];
  const state = coverageState({ retrieved: evidence, answer: answerText });
  /* مفيش سطر مصدر في الإجابة: الطالب طلبه صريح. التغطية لسه بتتحسب للتشخيص،
     والمصدر بيفضل جوه القطعة في الكوربس. */
  result = { ...result, text: answerText };
  const payload = { ok: true, text: result.text, model: result.model, provider: result.provider };

  if (body.debug === true) {
    payload.debug = {
      university: retrieval.university,
      state,
      domain: retrieval.domain || null,
      retrieved: (retrieval.matched || []).map((c) => ({ id: c.id, score: c.score })),
      chunkNumbers: numbersIn((retrieval.chunks || []).map((c) => `${c.title} ${c.text}`).join(' ')),
      factNumbers: numbersIn(`${UNIVERSITY_FACTS} ${UNIVERSITIES_FACTS} ${APP_FACTS}`),
    };
    /* تشخيص: أسماء الموديلات المتاحة فعلاً على الحساب (أسماء بس، مفيش أي سر) */
    if (groqKey) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/models', {
          headers: { Authorization: `Bearer ${groqKey}` },
        });
        const data = await res.json().catch(() => null);
        payload.debug.groqModels = (data?.data || []).map((m) => m.id);
      } catch {
        /* التشخيص اختياري، فشله مش بيأثر على الرد */
      }
    }
  }

  res.status(200).json(payload);

  // بعد ما الرد اتبعت: تسجيل السؤال، مغطّى أو فجوة، عشان لوحة الأدمن تشوف
  // الطالب بيسأل في إيه فعلاً. أي خطأ هنا مش بيأثر على الطالب.
  logGap({
    question: message,
    answer: result.text,
    retrieved: evidence,
    university: retrieval.university,
    state,
  }).catch(() => {});
  return;
}

// هل الإجابة بتتكلم عن الجزء ده من السؤال؟
/* جذر تقريبي للكلمة العربية: بيشيل السوابق واللواحق الشائعة عشان «أفتحها»
   و«تفتح» و«فتح» يبانوا نفس الكلمة. مش stemmer كامل ومش محتاج يكون: الفرق
   كله إننا منقولش للطالب «مش عندي معلومة موثقة» عن جزء اتجاوب فعلاً. */
const AR_SUFFIX = /(ها|هما|هم|هن|كما|كم|كن|نا|ها|ات|ون|ين|يه|ية|ه|ك|ي|ا)$/;
const AR_PREFIX = /^(وال|بال|كال|فال|ولل|ال|و|ف|ب|ك|ل|ي|ت|ن|ا)/;

export function arStem(word = '') {
  let w = String(word);
  for (let i = 0; i < 2; i += 1) {
    const next = w.replace(AR_SUFFIX, '');
    if (next === w || next.length < 3) break;
    w = next;
  }
  for (let i = 0; i < 2; i += 1) {
    const next = w.replace(AR_PREFIX, '');
    if (next === w || next.length < 3) break;
    w = next;
  }
  return w;
}

export function addressesPart(answer, part) {
  const answerTokens = new Set(normalize(answer).split(/\s+/).filter((t) => t.length >= 4));
  /* الجذور بتتحسب من كل الكلمات، حتى القصيرة زي «حفظ» و«نت»: الكلمة اللي
     في السؤال «أحفظ» بتطلع جذر «حفظ»، ولو استنينا الكلمات القصيرة من
     الإجابة الجذر ده ما كانش هيتلاقى. */
  const answerStems = new Set(
    normalize(answer)
      .split(/\s+/)
      .filter((t) => t.length >= 3)
      .map(arStem)
      .filter((t) => t.length >= 3),
  );
  const partTokens = normalize(part)
    .split(/\s+/)
    .filter((t) => t.length >= 4);
  return partTokens.some((token) => {
    if (answerTokens.has(token)) return true;
    const stem = arStem(token);
    if (stem.length < 3) return false;
    for (const other of answerStems) {
      if (other === stem) return true;
      /* «افتح» و«فتح» و«فتحها»: جذر قصير بيطلع من نفس الكلمة. */
      if (other.length >= 3 && stem.length >= 3 && (other.startsWith(stem) || stem.startsWith(other))) return true;
    }
    return false;
  });
}

// أرقام الإجابة (عربي أو إنجليزي) عشان نقيس مدى ارتكازها على المقتطفات.
function numbersIn(text) {
  const western = String(text || '')
    .replace(/[\u0660-\u0669]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\u06F0-\u06F9]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/,/g, '');
  return [...new Set(western.match(/\d+(?:\.\d+)?/g) || [])];
}
