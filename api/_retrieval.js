// استرجاع بسيط فوق كوربس المعرفة — من غير أي خدمة خارجية.
// كل قطعة معرفة (chunk) ليها عنوان ونص ومصدر وتاريخ ووسوم، وبعض القطع ليها
// uni (الجامعة اللي بتتكلم عنها). بنطبّع العربي، وبنشيل كلمات الوقف، وبنحسب
// درجة تشابه بين سؤال الطالب وكل قطعة، وبنفلتر بالجامعة لو السؤال سماها.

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

// أسماء الجامعات زي ما الطالب بيكتبها، وكلها متطبّعة.
export const UNI_ALIASES = {
  delta: ['الدلتا', 'دلتا', 'قويسنا', 'dtu'],
  nctu: ['القاهرة الجديدة', 'القاهره الجديده', 'التجمع الخامس', 'nctu'],
  btu: ['بني سويف', 'بنى سويف', 'btu'],
  borg: ['برج العرب', 'الاسكندرية', 'الاسكندريه', 'borg'],
  ept: ['شرق بورسعيد', 'بورسعيد', 'ept'],
  oct: ['اكتوبر', '6 اكتوبر', 'otu'],
  samannoud: ['سمنود', 'stu'],
  'assiut-new': ['اسيوط الجديدة', 'اسيوط الجديده'],
  taiba: ['طيبة', 'طيبه', 'الاقصر', 'taiba'],
  hitu: ['حلوان', 'hitu'],
  aitu: ['اسيوط الدولية', 'المصرية الالمانية', 'aitu'],
  fitu: ['الفيوم', 'fitu'],
  sewedy: ['السويدي', 'السويدى', 'sewedy', 'sutech'],
  saxony: ['ساكسوني', 'ساكسونى', 'saxony'],
};

const UNI_INDEX = Object.entries(UNI_ALIASES).flatMap(([slug, aliases]) =>
  aliases.map((a) => ({ slug, alias: normalize(a) })).filter((x) => x.alias)
);

/** بيرجّع مفتاح الجامعة اللي السؤال بيسميها، أو null. */
export function detectUniversity(text) {
  // «أسيوط التكنولوجية الدولية» و«الفيوم التكنولوجية الدولية»: بنشيل كلمة
  // «تكنولوجية» قبل المطابقة عشان الاسم يطابق مهما اتكتب بالكامل.
  const n = ` ${normalize(text).replace(/\bتكنولوجيه\b/g, ' ').replace(/\s+/g, ' ')} `;
  let found = null;
  let foundLen = 0;
  for (const { slug, alias } of UNI_INDEX) {
    if (alias.length > foundLen && n.includes(alias)) {
      found = slug;
      foundLen = alias.length;
    }
  }
  return found;
}

const CLASS_RULES = [
  ['money', ['مصاريف', 'رسوم', 'فلوس', 'جنيه', 'قسط', 'اقساط', 'منحة', 'منح', 'خصم', 'تكلفه', 'مبلغ', 'سعر', 'غالي', 'ارخص']],
  ['admissions', ['تنسيق', 'مجموع', 'حد ادني', 'الحد الادني', 'قبول', 'رغبات', 'تكميلي', 'اغتراب', 'تحويل', 'ثانويه', 'دبلوم فني', 'اختبار قبول', 'نسبه', 'شهاده معادله', 'stem', 'igcse', 'ازهرية']],
  ['graduation', ['تخرج', 'لقب', 'نقابه', 'ماجستير', 'دكتوراه', 'بكالوريوس مهني', 'شهاده التخرج', 'مشروع التخرج']],
  ['work', ['شغل', 'وظيفه', 'وظايف', 'تدريب صيفي', 'سوق العمل', 'مرتب', 'رواتب', 'سي في', 'فريلانس', 'تجنيد', 'جيش', 'بعثة', 'منح دراسية']],
  ['study-help', ['قانون', 'معادله', 'هيدروليك', 'نيوماتيك', 'plc', 'حساس', 'تروس', 'pid', 'عزم', 'تبريد', 'حمل حراري', 'اوم', 'فولت', 'امبير', 'اسطوانه', 'موتور']],
  ['study', ['امتحان', 'درجات', 'رسب', 'رسوب', 'غياب', 'ساعات معتمده', 'ترم', 'مذاكره', 'محاضره', 'سكشن', 'ماده', 'مواد', 'منهج', 'لائحه', 'تقييم', 'كورس']],
  ['daily', ['سكن', 'مدن جامعية', 'مواصلات', 'اتوبيس', 'زي', 'يونيفورم', 'معمل', 'ورشه', 'كافيتريا', 'منصه', 'انشطه', 'اتحاد', 'جدول الدراسه', 'مواعيد المحاضرات']],
  ['app', ['التطبيق', 'حنكش', 'ماتريال', 'درايف', 'صفحه', 'اشعار', 'جرس', 'تايمر', 'بومودورو', 'بنك الامتحانات', 'خطه المذاكره', 'الجدول بتاع التطبيق', 'ادوات']],
  ['university-info', ['جامعة', 'كليه', 'برامج', 'تخصص', 'كليات', 'عنوان', 'مكان الجامعة', 'مقر']],
];

/** تصنيف سريع للسؤال: نوع رئيسي وكلمة دالة. */
export function classify(question) {
  const n = ` ${normalize(question)} `;
  for (const [main, words] of CLASS_RULES) {
    for (const w of words) {
      const nw = normalize(w);
      if (nw && n.includes(nw)) return { main, sub: w };
    }
  }
  return { main: 'general', sub: '' };
}

/** بيرجّع أعلى القطع الملائمة للسؤال، مع فلترة بالجامعة لو اتسمّت. */
export function retrieve(question, { maxChunks = 4, minScore = 4.5, maxChars = 4200, university = null } = {}) {
  const qTokens = [...new Set(tokens(question))];
  const uni = university || detectUniversity(question);
  if (!qTokens.length) return { chunks: [], scored: [], university: uni };

  const scored = CHUNKS.map((chunk) => {
    let score = 0;
    for (const t of qTokens) {
      if (chunk.bag.has(t)) score += weight(t) * Math.min(2, chunk.bag.get(t));
      else if ([...chunk.bag.keys()].some((k) => k.length > 3 && (k.startsWith(t) || t.startsWith(k)))) {
        score += weight(t) * 0.5;
      }
      if (chunk.titleTokens.has(t)) score += weight(t) * 0.6;
    }
    for (const tag of chunk.tags || []) {
      const nt = normalize(tag);
      if (qTokens.some((t) => nt.includes(t) || t.includes(nt))) score += 1.2;
    }
    // فلترة الجامعة: قطعة عن جامعة تانية ما تنافسش قطعة عن الجامعة المسماة.
    if (uni && chunk.uni && chunk.uni !== uni) score -= 1000;
    if (uni && chunk.uni === uni) score += 2.5;
    return { id: chunk.id, title: chunk.title, domain: chunk.domain, uni: chunk.uni || null, score: Number(score.toFixed(2)) };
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
  return { chunks: picked, scored: scored.slice(0, 6), university: uni };
}

/** البلوك اللي بيتحط في البرومبت. فاضي لو مفيش حاجة قريبة من السؤال. */
export function retrievalBlock(question, opts = {}) {
  const { chunks, scored, university } = retrieve(question, opts);
  if (!chunks.length) return { block: '', matched: [], university, state: 'no_retrieval' };
  const body = chunks
    .map((c, i) => `[${i + 1}] ${c.title} — ${c.domain} (مصدر: ${c.source} · ${c.date})\n${c.text}`)
    .join('\n\n');
  const block = `مقتطفات موثقة متعلقة بسؤال الطالب (استخدمها هي، ولو مش كافية قول إن المعلومة مش عندك موثقة):\n\n${body}`;
  return {
    block,
    chunks,
    matched: scored.filter((s) => chunks.some((c) => c.id === s.id)),
    university,
    state: 'covered',
  };
}

// كلمات بتدل على برنامج أو فرقة، فالسؤال يبقى محدد ومش محتاج توضيح.
const PROGRAMME_HINTS = [
  'ميكاترونكس', 'اوتوترونكس', 'تبريد', 'تكييف', 'طاقه متجدده', 'طاقه جديده', 'اطرااف', 'اطراف',
  'اسطمبات', 'غزل', 'نسيج', 'ملابس', 'تصنيع غذائي', 'فندقيه', 'سياحيه', 'سكه حديد', 'اليه صناعيه',
  'تحكم', 'ذكاء اصطناعي', 'علوم بيانات', 'امن سيبراني', 'كهرباء', 'ميكانيكا', 'تمريض', 'صحة عامه',
  'لوجستيات', 'اوتوموتيف', 'اتصالات', 'بترول', 'زراعه', 'انتاج دوائي', 'تركيبات اسنان', 'معلوماتيه',
  'فرقه', 'السنه الاولي', 'السنه التانيه', 'السنه التالته', 'السنه الرابعه', 'اولي', 'تانيه', 'تالته', 'رابعه',
];

/** هل السؤال بيحدد جامعة أو برنامج أو فرقة؟ */
export function hasEntity(text) {
  if (detectUniversity(text)) return true;
  const n = ` ${normalize(text)} `;
  return PROGRAMME_HINTS.some((hint) => n.includes(normalize(hint)));
}

/** السؤال بيقول «الحكومية» أو «الخاصة» أو «كل الجامعات»؟ ساعتها ما ينفعش نسأله عن جامعة. */
export function isGeneralScope(text) {
  const n = normalize(text);
  return /(حكومي|خاص|اهلي|كل الجامعات|الجامعات التكنولوجيه|جميع الجامعات|وافد|وافدين|دولار)/.test(n);
}

/** تقسيم السؤال اللي فيه أكتر من مطلب لجزئين. */
export function questionParts(message) {
  const parts = String(message)
    .split(/\s+و(?=[\u0600-\u06FF])|\s+أو\s+|،|\?|؟/)
    .map((part) => part.trim())
    .filter((part) => part.split(/\s+/).length >= 2);
  if (parts.length < 2) return [];
  const asksTwo = parts.some((part) => /(كام|ايه|إيه|ليه|فين|امتى|هل|ازاي|إزاي)/.test(normalize(part)));
  return asksTwo ? parts : [];
}

/** استرجاع لسؤال فيه أكتر من جزء: كل جزء بياخد مقتطفاته، والنتيجة مدموجة. */
export function retrievalBlockMulti(parts, opts = {}) {
  const seen = new Set();
  const chunks = [];
  const matched = [];
  for (const part of parts) {
    const result = retrieve(part, { ...opts, maxChunks: 3 });
    for (const chunk of result.chunks) {
      if (seen.has(chunk.id)) continue;
      seen.add(chunk.id);
      chunks.push(chunk);
    }
    for (const item of result.matched || []) {
      if (!matched.some((m) => m.id === item.id)) matched.push(item);
    }
  }
  if (!chunks.length) return { block: '', chunks: [], matched: [], university: opts.university || null, state: 'no_retrieval' };
  const body = chunks
    .map((c, i) => `[${i + 1}] ${c.title} — ${c.domain} (مصدر: ${c.source} · ${c.date})\n${c.text}`)
    .join('\n\n');
  const required = parts.map((p, i) => `${i + 1}) ${p}`).join('\n');
  const block = `السؤال فيه أكتر من مطلب. لازم تجاوب على كل مطلب، ولو مطلب مش عندك قول صريح إنه مش عندك موثق:\n${required}\n\nمقتطفات موثقة:\n\n${body}`;
  return { block, chunks, matched, university: opts.university || null, state: 'covered' };
}
