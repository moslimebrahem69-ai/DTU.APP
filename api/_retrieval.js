// استرجاع بسيط فوق كوربس المعرفة — من غير أي خدمة خارجية.
// التصميم: كل قطعة معرفة (chunk) ليها عنوان ونص ومصدر وتاريخ ووسوم. بنطبّع
// العربي (همزات، تاء مربوطة، ياء، تشكيل، تطويل)، وبنشيل كلمات الوقف، وبنحسب
// درجة تشابه بين سؤال الطالب وكل قطعة. بنرجّع أعلى قطع فوق حد أدنى، وبس.
// الهدف: الموديل يشوف الشريحة المتعلقة بالسؤال، مش الكوربس كله في كل رسالة.

import { CORPUS } from './corpus/index.js';

const AR_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export function normalize(text) {
  return String(text || '')
    .replace(AR_DIACRITICS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
}

const STOP = new Set(
  ('من في على عن الي الى إلى مع هذا هذه ذلك التي الذي اللي هو هي هم ان أن إن ما لا مش مو او أو ثم قد كان كانت يكون ايه إيه كام كم ازاي إزاي ليه ليش وين فين هل يعني عايز عاوز ممكن برضو كمان جدا كل بعض اي أي شيء حاجه حاجة عند عندي ليا ليك ازاى جامعة جامعه كليه كلية تكنولوجية تكنولوجيا مصر مصريه مصري برنامج برامج تكنولوجي كليات جامعات'
  ).split(/\s+/).map(normalize).filter(Boolean)
);

function tokens(text) {
  return normalize(text)
    .split(/\s+/)
    .map((t) => t.replace(/^ال/, ''))
    .filter((t) => t.length >= 2 && !STOP.has(t));
}

const CHUNKS = CORPUS.map((chunk) => {
  const bag = new Map();
  for (const t of tokens(`${chunk.title} ${chunk.text} ${(chunk.tags || []).join(' ')}`)) {
    bag.set(t, (bag.get(t) || 0) + 1);
  }
  return { ...chunk, bag, titleTokens: new Set(tokens(chunk.title)) };
});

const DF = new Map();
for (const c of CHUNKS) for (const t of c.bag.keys()) DF.set(t, (DF.get(t) || 0) + 1);
const N = CHUNKS.length || 1;

function weight(token) {
  const df = DF.get(token) || 0;
  return 1 + Math.log((N + 1) / (df + 1));
}

/** بيرجّع أعلى القطع الملائمة للسؤال. */
export function retrieve(question, { maxChunks = 4, minScore = 4.5, maxChars = 4200 } = {}) {
  const qTokens = [...new Set(tokens(question))];
  if (!qTokens.length) return { chunks: [], scored: [] };

  const scored = CHUNKS.map((chunk) => {
    let score = 0;
    for (const t of qTokens) {
      if (chunk.bag.has(t)) score += weight(t) * Math.min(2, chunk.bag.get(t));
      else if ([...chunk.bag.keys()].some((k) => k.length > 3 && (k.startsWith(t) || t.startsWith(k)))) {
        score += weight(t) * 0.5;
      }
      if (chunk.titleTokens.has(t)) score += weight(t) * 0.6;
    }
    // الوسوم وزنها أعلى شوية: هي اللي بنحدد بيها الموضوع يدوياً.
    for (const tag of chunk.tags || []) {
      const nt = normalize(tag);
      if (qTokens.some((t) => nt.includes(t) || t.includes(nt))) score += 1.2;
    }
    return { id: chunk.id, title: chunk.title, domain: chunk.domain, score: Number(score.toFixed(2)) };
  }).sort((a, b) => b.score - a.score);

  const picked = [];
  let used = 0;
  const top = scored[0]?.score || 0;
  for (const s of scored) {
    if (picked.length >= maxChunks || s.score < minScore) break;
    if (top > 0 && s.score < top * 0.3) break;
    const chunk = CHUNKS.find((c) => c.id === s.id);
    if (used + chunk.text.length > maxChars) continue;
    picked.push(chunk);
    used += chunk.text.length;
  }
  return { chunks: picked, scored: scored.slice(0, 6) };
}

/** البلوك اللي بيتحط في البرومبت. فاضي لو مفيش حاجة قريبة من السؤال. */
export function retrievalBlock(question) {
  const { chunks, scored } = retrieve(question);
  if (!chunks.length) return { block: '', matched: [] };
  const body = chunks
    .map(
      (c, i) =>
        `[${i + 1}] ${c.title} — ${c.domain} (مصدر: ${c.source} · ${c.date})\n${c.text}`
    )
    .join('\n\n');
  const block = `مقتطفات موثقة متعلقة بسؤال الطالب (استخدمها هي، ولو مش كافية قول إن المعلومة مش عندك موثقة):\n\n${body}`;
  return { block, matched: scored.filter((s) => chunks.some((c) => c.id === s.id)) };
}
