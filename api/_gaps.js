// تسجيل فجوات المعرفة: أي سؤال الاسترجاع مالقيش له حاجة، أو الموديل رفض
// يجاوب عليه، بيتسجل عشان يبان في تقرير دوري. التسجيل ما بيوقفش الإجابة
// وما بيكسرش الرد لو قاعدة البيانات وقعت أو مش متظبطة.

import { classify, detectDomain, detectUniversity } from './_retrieval.js';

const REFUSAL_RE =
  /(مش عندي موثق|مش موثق|مش منشور|غير منشور|مش متأكد|مش معروف|ما عنديش|مفيش عندي|المعلومه دي مش|مش موجود عندي|مش متوفر عندي|مش لاقي معلومه|معرفش|لا املك معلومه)/;

export function isRefusal(text = '') {
  return REFUSAL_RE.test(String(text));
}

export function normalizeQuestion(q = '') {
  return String(q)
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, 500);
}

function config() {
  // VITE_* مش سر: نفس المتغيرات اللي التطبيق بيستخدمها، وموجودة أصلاً على Vercel.
  // بنقراها كخط تاني عشان السجل يشتغل من غير ما يتضاف أي متغير جديد.
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  return url && key ? { url, key } : null;
}

/** حالة التغطية لسؤال واحد: covered / refusal / no_retrieval */
export function coverageState({ retrieved = [], answer = '' }) {
  if (!retrieved.length) return 'no_retrieval';
  if (isRefusal(answer)) return 'refusal';
  return 'covered';
}

/**
 * بيسجّل السؤال في Supabase لو فيه إعدادات. بيرجع بسرعة، وأي خطأ بيتبلع.
 * النداء بيتم بعد ما الرد يتبعت للطالب، فمش بيأثر على سرعة الإجابة.
 */
export async function logGap({ question, answer = '', retrieved = [], university = null, state }) {
  const cfg = config();
  if (!cfg) return { skipped: 'no_supabase' };

  const cls = classify(question);
  /* سؤال التطبيق بيتسجل كـapp حتى لو classify حطّه في «study» (لأن كلمة
     زي «خطة المذاكرة» بتقع في تصنيف الدراسة). التصنيف ده اللي بيظهر في
     تقرير الفجوات عند الأدمن، فالمهم إنه يوصف السؤال صح. */
  const mainClass = detectDomain(question) === 'app' ? 'app' : cls.main;
  const payload = {
    p_question: String(question).slice(0, 1000),
    p_question_norm: normalizeQuestion(question),
    p_main_class: mainClass,
    p_sub_class: cls.sub || null,
    p_university: university || detectUniversity(question) || null,
    p_state: state,
    p_top_chunk: retrieved[0]?.id || null,
    p_score: typeof retrieved[0]?.score === 'number' ? retrieved[0].score : null,
    p_refused: isRefusal(answer),
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/hanaksh_log_gap`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error('[gaps] log failed', res.status, detail.slice(0, 200));
      return { error: res.status };
    }
    return { ok: true };
  } catch (err) {
    console.error('[gaps] log error', err?.name === 'AbortError' ? 'timeout' : String(err));
    return { error: String(err) };
  } finally {
    clearTimeout(timer);
  }
}
