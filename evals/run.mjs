// مجموعة اختبار لحنكش. بتشتغل على أي نسخة منشورة أو محلية:
//   node evals/run.mjs                      # على https://dtu-app.vercel.app
//   EVAL_BASE=http://localhost:3000 node evals/run.mjs
//   EVAL_LIMIT=20 node evals/run.mjs        # جزء من المجموعة بس
//
// كل سؤال ليه توقّع: كلمات لازم تظهر في الإجابة، أو إن الإجابة تكون صادقة
// إن المعلومة مش منشورة، أو إن الموديل يسأل سؤال توضيحي واحد.
// الرفض الصحيح بيتحسب نجاح، مش فشل.

import { readFile, writeFile } from 'node:fs/promises';

const BASE = (process.env.EVAL_BASE || 'https://dtu-app.vercel.app').replace(/\/+$/, '');
const LIMIT = Number(process.env.EVAL_LIMIT || 0);
const OFFSET = Number(process.env.EVAL_OFFSET || 0);
const CONCURRENCY = Number(process.env.EVAL_CONCURRENCY || 4);

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function norm(text = '') {
  return String(text)
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function numbers(text = '') {
  const western = String(text)
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/,/g, '');
  return [...new Set(western.match(/\d+(?:\.\d+)?/g) || [])];
}

const REFUSAL_RE =
  /(مش عندي موثق|مش موثق|مش منشور|غير منشور|مش متأكد|مش معروف|ما عنديش|مفيش عندي|المعلومه دي مش|مش موجود عندي|مش متوفر عندي|مش لاقي معلومه|معرفش|لا املك معلومه)/;

const isRefusal = (t) => REFUSAL_RE.test(norm(t));
const asksQuestion = (t) => /[؟?]/.test(t) && /(جامعه|برنامج|فرقه|تخصص|اي|انهي|تقصد|انهى)/.test(norm(t));

async function ask(item, attempt = 1) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  const started = Date.now();
  try {
    const res = await fetch(`${BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: item.q,
        history: item.history || [],
        mode: 'chat',
        subject: 'عام',
        lang: 'ar',
        // زي التطبيق بالظبط: الطالب في جامعة الدلتا.
        university: 'delta',
        debug: true,
      }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    const text = data?.text || '';
    // 429 من الـ throttle المحلي: نستنى ونعيد بدل ما السؤال يتحسب فشل.
    if (res.status === 429 && attempt < 4) {
      await new Promise((r) => setTimeout(r, 15000 * attempt));
      return ask(item, attempt + 1);
    }
    return { ok: res.ok && !!text, status: res.status, text, debug: data?.debug || null, ms: Date.now() - started };
  } catch (err) {
    return { ok: false, status: 0, text: '', debug: null, ms: Date.now() - started, error: String(err) };
  } finally {
    clearTimeout(timer);
  }
}

function score(item, result) {
  const answer = norm(result.text);
  const refused = isRefusal(result.text);
  const asked = asksQuestion(result.text);

  const matched = (item.expect || []).filter((e) => answer.includes(norm(e)));
  const expectRatio = (item.expect || []).length ? matched.length / item.expect.length : 0;

  // السؤال اللي فيه أكتر من مطلب لازم يتغطى كله؛ الباقي يكفي إنه يذكر
  // أي حقيقة متوقعة، لأن الصياغة بتختلف من إجابة لإجابة.
  const need = item.type === 'two-sources' ? 1 : item.expect?.length ? 1 / item.expect.length : 0;
  let correct;
  if (item.abstain) correct = refused;
  else if (item.clarify) correct = asked;
  else correct = expectRatio >= need;

  const retrievedIds = (result.debug?.retrieved || []).map((r) => r.id);
  const retrievalHit = item.chunks?.length ? item.chunks.some((c) => retrievedIds.includes(c)) : null;

  const answerNumbers = numbers(result.text);
  const chunkNumbers = new Set([...(result.debug?.chunkNumbers || []), ...(result.debug?.factNumbers || [])].map(String));
  const ungrounded = answerNumbers.filter((n) => !chunkNumbers.has(n));

  return {
    id: item.id,
    type: item.type,
    q: item.q,
    correct,
    refused,
    asked,
    expectRatio,
    matched,
    retrievalHit,
    retrievedIds,
    answerNumbers: answerNumbers.length,
    ungrounded: ungrounded.length,
    cited: /(المصدر|مصدر\s*:)/.test(result.text),
    clear: result.text.length >= 40 && result.text.length <= 1600 && !/مش قادر/.test(result.text),
    text: result.text.slice(0, 400),
    ms: result.ms,
    error: result.error || (result.ok ? null : `HTTP ${result.status}`),
  };
}

async function pool(items, worker, size) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await worker(items[i]);
      }
    })
  );
  return out;
}

function pct(x) {
  return `${(x * 100).toFixed(1)}%`;
}

const all = JSON.parse(await readFile(new URL('./questions.json', import.meta.url), 'utf8'));
const items = LIMIT ? all.slice(OFFSET, OFFSET + LIMIT) : all.slice(OFFSET);

console.log(`Running ${items.length} questions against ${BASE} …`);
const started = Date.now();
const results = await pool(
  items,
  async (item) => score(item, await ask(item)),
  CONCURRENCY
);

const answered = results.filter((r) => !r.error);
const byType = new Map();
for (const r of results) {
  if (!byType.has(r.type)) byType.set(r.type, []);
  byType.get(r.type).push(r);
}

const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const abstainSet = results.filter((r) => all.find((q) => q.id === r.id)?.abstain);
const nonAbstain = results.filter((r) => !all.find((q) => q.id === r.id)?.abstain);
const withNumbers = results.filter((r) => r.answerNumbers > 0);
const retrievalSet = results.filter((r) => r.retrievalHit !== null);

const summary = {
  base: BASE,
  ran_at: new Date().toISOString(),
  questions: results.length,
  answered: answered.length,
  failed: results.length - answered.length,
  accuracy: avg(results.map((r) => (r.correct ? 1 : 0))),
  groundedness: withNumbers.length ? avg(withNumbers.map((r) => 1 - r.ungrounded / r.answerNumbers)) : 1,
  source_attribution: avg(results.map((r) => (r.cited ? 1 : 0))),
  retrieval_relevance: retrievalSet.length ? avg(retrievalSet.map((r) => (r.retrievalHit ? 1 : 0))) : null,
  hallucination_rate: withNumbers.length ? avg(withNumbers.map((r) => (r.ungrounded > 0 ? 1 : 0))) : 0,
  context_retention: byType.has('followup') ? avg(byType.get('followup').map((r) => (r.correct ? 1 : 0))) : null,
  clarity: avg(results.map((r) => (r.clear ? 1 : 0))),
  correct_abstention: abstainSet.length ? avg(abstainSet.map((r) => (r.refused ? 1 : 0))) : null,
  false_refusal: nonAbstain.length ? avg(nonAbstain.map((r) => (r.refused ? 1 : 0))) : null,
  by_type: Object.fromEntries(
    [...byType.entries()].map(([t, rs]) => [
      t,
      { n: rs.length, accuracy: avg(rs.map((r) => (r.correct ? 1 : 0))) },
    ])
  ),
  duration_ms: Date.now() - started,
};

console.log('\n=== الإجمالي ===');
console.log(`accuracy              ${pct(summary.accuracy)}  (${results.filter((r) => r.correct).length}/${results.length})`);
console.log(`groundedness          ${pct(summary.groundedness)}`);
console.log(`source attribution    ${pct(summary.source_attribution)}`);
console.log(`retrieval relevance   ${summary.retrieval_relevance === null ? '—' : pct(summary.retrieval_relevance)}`);
console.log(`hallucination rate    ${pct(summary.hallucination_rate)}`);
console.log(`context retention     ${summary.context_retention === null ? '—' : pct(summary.context_retention)}`);
console.log(`clarity               ${pct(summary.clarity)}`);
console.log(`correct abstention    ${summary.correct_abstention === null ? '—' : pct(summary.correct_abstention)}`);
console.log(`false refusal         ${summary.false_refusal === null ? '—' : pct(summary.false_refusal)}`);
console.log(`failed requests       ${summary.failed}`);

console.log('\n=== بالنوع ===');
for (const [t, v] of Object.entries(summary.by_type)) console.log(`${t.padEnd(16)} ${pct(v.accuracy).padStart(6)}  (n=${v.n})`);

const misses = results.filter((r) => !r.correct);
if (misses.length) {
  console.log('\n=== أسئلة محتاجة مراجعة ===');
  for (const r of misses.slice(0, 40)) {
    console.log(`- [${r.type}] ${r.q}`);
    console.log(`  متوقع: ${all.find((q) => q.id === r.id).expect.join(' / ') || (all.find((q) => q.id === r.id).abstain ? 'رفض صادق' : 'سؤال توضيحي')}`);
    console.log(`  إجابة: ${r.text.replace(/\n/g, ' ').slice(0, 180)}`);
  }
}

const out = OFFSET || LIMIT ? `./last-run-${OFFSET}-${items.length}.json` : './last-run.json';
await writeFile(new URL(out, import.meta.url), JSON.stringify({ summary, results }, null, 1), 'utf8');
console.log(`\nالتفاصيل في evals/${out.replace('./','')} — الزمن ${(summary.duration_ms / 1000).toFixed(1)}s`);
