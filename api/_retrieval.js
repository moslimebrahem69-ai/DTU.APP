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

/* ── توجيه المجال ─────────────────────────────────────────────────────────
   الكوربس فيه أكتر من مجال (التطبيق نفسه، الجامعات، المذاكرة، الشغل).
   سؤال عن التطبيق بيتجاب من قطع التطبيق بس: من غير التوجيه ده، قطعة جامعة
   فيها «كلية» و«برنامج» بتغلب قطعة تطبيق، والإجابة تبقى عن الجامعة بدل
   الشاشة اللي الطالب بيسأل عنها.

   التوجيه مقصود إنه محافظ: قايمة كلمات بتخص واجهة التطبيق (اسم التطبيق،
   حنكش، الصفحات، الجرس، الإعدادات، درايف، الماتريال، التايمر…) ومسارات
   مكتوبة زي /college. كلمات عامة زي «امتحانات» أو «الجدول» أو «التدريبات»
   مش هنا، لأنها بتتسأل عن الجامعة برضه. لو مفيش تطابق، السلوك زي الأول
   بالحرف: كل المجالات بتتنافس مع بعض. */

const APP_HINTS = [
  'التطبيق', 'تطبيق', 'الابليكيشن', 'ابلکيشن', 'app', 'موقعكم', 'المنصه', 'المنصة',
  'حنكش', 'hankash', 'hinkish', 'المساعد', 'الشات', 'المحادثه', 'المحادثة',
  'الجرس', 'جرس', 'اشعارات', 'إشعارات', 'الاشعارات', 'الإشعارات', 'بوش', 'push',
  'الاعدادات', 'إعدادات', 'اعدادات', 'settings',
  'ماتريال', 'ماتريال جديده', 'ماتريال جديدة', 'درايف', 'drive',
  'محاضرات', 'سكاشن', 'شيتات', 'امتحانات سابقه', 'امتحانات سابقة', 'ملخصات',
  'التايمر', 'تايمر', 'مؤقت', 'بومودورو', 'pomodoro',
  'خطه المذاكره', 'خطة المذاكرة', 'خطه مذاكره', 'خطة مذاكرة', 'study plan',
  'بنك الاسئله', 'بنك الأسئلة', 'بنك الامتحانات', 'كويز', 'كويزات', 'quiz',
  'لوحه الاداره', 'لوحة الإدارة', 'ادمن', 'admin', 'لوحة التحكم',
  'تثبيت', 'ثبت التطبيق', 'الشاشه الرئيسيه', 'الشاشة الرئيسية', 'الرئيسيه', 'الرئيسية',
  'اوفلاين', 'أوفلاين', 'من غير نت', 'بدون نت', 'pwa', 'apk',
  'الثيم', 'ثيم', 'الوضع الليلي', 'الدارك', 'اللغه', 'اللغة',
  'مشروعي', 'الدليل', 'الفريلانس', 'فريلانس', 'برومبت', 'برومبتات',
  'المنصات', 'منصات تعلم', 'يوتيوب', 'ادوات الذكاء الاصطناعي', 'أدوات الذكاء الاصطناعي',
  'المايك', 'الميكروفون', 'صوتك', 'بتتكلم', 'بتسمعني',
];

/* مسارات مكتوبة في السؤال نفسه: /college أو /exams/quiz/... */
const APP_ROUTE_RE = /\/(ai-tutor|college|exams|schedule|study-plan|timer|trainings|updates|projects|directory|freelance|prompts|course|platforms|youtube|ai-tools|files|settings|about|admin)\b/i;

const APP_HINTS_N = APP_HINTS.map(normalize).filter(Boolean);

/* مفردات مسائل المادة: قانون، معادلة، حسب/احسب، وحدات، ومصطلحات
   الميكاترونكس. وجود واحدة منها معناه إن السؤال مسألة مش سؤال جامعة. */
const STUDY_HINTS = [
  'قانون', 'معادله', 'معادلة', 'احسب', 'بحسب', 'بتحسب', 'حساب', 'نسبه التروس',
  'هيدروليك', 'نيوماتيك', 'plc', 'حساس', 'حساسات', 'تروس', 'pid', 'عزم', 'موتور',
  'تبريد', 'حمل حراري', 'اوم', 'فولت', 'امبير', 'اسطوانه', 'اسطوانة', 'بار', 'باسكال',
  'وحدات', 'تحويل', 'قدره', 'كفاءه', 'دوره تشغيل', 'لادر', 'ladder', 'سكان',
];
const STUDY_HINTS_N = STUDY_HINTS.map(normalize).filter(Boolean);

/** بيرجّع مجال السؤال لو باين، أو null لو مش واضح.
 *  التطبيق الأول (كلماته صريحة)، وبعده الجامعات والمذاكرة والشغل بتصنيف
 *  classify اللي كان موجود أصلاً — الفرق إن التصنيف بقى بيحدد المجموعة
 *  اللي تتنافس، مش بس وسم في تقرير الفجوات. */
export function detectDomain(text) {
  const raw = String(text || '');
  if (APP_ROUTE_RE.test(raw)) return 'app';
  const n = ` ${normalize(raw)} `;
  for (const hint of APP_HINTS_N) {
    if (n.includes(` ${hint} `) || n.includes(hint)) return 'app';
  }
  /* المذاكرة الحسابية قبل الجامعات: «نسبة التروس» فيها «نسبة»، و«نسبة»
     كلمة تنسيق في القايمة، فالسؤال كان بيتحول لجامعات. بنفحص مفردات
     المادة الأول. */
  if (STUDY_HINTS_N.some((h) => n.includes(h))) return 'study';
  if (detectUniversity(raw)) return 'universities';
  const main = classify(raw).main;
  if (main === 'study-help') return 'study';
  if (main === 'work') return 'work';
  if (main === 'money' || main === 'admissions' || main === 'graduation' || main === 'study' || main === 'daily' || main === 'university-info') return 'universities';
  return null;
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
export function retrieve(question, { maxChunks = 4, minScore = 4.5, maxChars = 4200, university = null, domain = null } = {}) {
  const qTokens = [...new Set(tokens(question))];
  const uni = university || detectUniversity(question);
  const pickedDomain = domain || detectDomain(question);
  if (!qTokens.length) return { chunks: [], scored: [], university: uni, domain: pickedDomain };

  let scored = CHUNKS.map((chunk) => {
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
    /* قطع التطبيق كتير (٦٢ قطعة) وكلها بالعربي، فبتنافس سؤال مش عنها لو
       سبناها. بنخصم منها خصم صغير لما السؤال مش عن التطبيق: بتفضل موجودة
       لو هي أحسن حاجة، وبتبطل تغلب قطعة جامعة أو مادة. */
    if (pickedDomain && pickedDomain !== 'app' && chunk.domain === 'app') score -= 1000;
    else if (!pickedDomain && chunk.domain === 'app') score -= 2.5;
    return { id: chunk.id, title: chunk.title, domain: chunk.domain, uni: chunk.uni || null, score: Number(score.toFixed(2)) };
  }).sort((a, b) => b.score - a.score);

  /* تقييد المجال: بنقبل قطع المجال اللي اتحدد بس لو فيها حاجة قريبة فعلاً
     (٣ أو أكتر). لو مفيش، بنسيب كل المجالات تتنافس زي الأول — التوجيه
     ما يبقاش سبب في إن الإجابة تفضل فاضية. */
  let domainNote = null;
  if (pickedDomain) {
    const inDomain = scored.filter((s) => s.domain === pickedDomain);
    const domainTop = inDomain[0]?.score || 0;
    if (domainTop >= 3) {
      scored = inDomain;
      domainNote = pickedDomain;
    }
  }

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
  return { chunks: picked, scored: scored.slice(0, 6), university: uni, domain: domainNote };
}

/* شكل المقتطف في البرومبت: [رقم] العنوان (مصدر: … · التاريخ).
   اسم المجال (app/universities) مقصود إنه مش هنا: ده تصنيف داخلي بيتقرا في
   debug وفي تقرير الفجوات، ولما كان في سطر المقتطف الموديل كان بينقله في
   الإجابة، فالطالب يشوف «المصدر: [1] قسم الاختبارات — app». المصدر اللي
   بيتقال للطالب هو اللي بين القوسين. */

/** البلوك اللي بيتحط في البرومبت. فاضي لو مفيش حاجة قريبة من السؤال. */
export function retrievalBlock(question, opts = {}) {
  const { chunks, scored, university, domain } = retrieve(question, opts);
  if (!chunks.length) return { block: '', matched: [], university, domain: domain || null, state: 'no_retrieval' };
  const body = chunks
    .map((c, i) => `[${i + 1}] ${c.title} (مصدر: ${c.source} · ${c.date})\n${c.text}`)
    .join('\n\n');
  const block = `مقتطفات موثقة متعلقة بسؤال الطالب (استخدمها هي، ولو مش كافية قول إن المعلومة مش عندك موثقة):\n\n${body}`;
  return {
    block,
    chunks,
    matched: scored.filter((s) => chunks.some((c) => c.id === s.id)),
    university,
    domain: domain || null,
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
    /* retrieve() بيرجّع scored مش matched؛ matched هنا كان دايمًا فاضي،
       فحالة التغطية كانت بتطلع no_retrieval على سؤال اتجاوب فعلاً. */
    for (const item of result.scored || []) {
      if (!result.chunks.some((c) => c.id === item.id)) continue;
      if (!matched.some((m) => m.id === item.id)) matched.push(item);
    }
  }
  if (!chunks.length) return { block: '', chunks: [], matched: [], university: opts.university || null, state: 'no_retrieval' };
  const body = chunks
    .map((c, i) => `[${i + 1}] ${c.title} (مصدر: ${c.source} · ${c.date})\n${c.text}`)
    .join('\n\n');
  const required = parts.map((p, i) => `${i + 1}) ${p}`).join('\n');
  const block = `السؤال فيه أكتر من مطلب. لازم تجاوب على كل مطلب، ولو مطلب مش عندك قول صريح إنه مش عندك موثق:\n${required}\n\nمقتطفات موثقة:\n\n${body}`;
  return { block, chunks, matched, university: opts.university || null, state: 'covered' };
}

/* ── واجهة بحث مباشرة في الكوربس ──────────────────────────────────────────
   الاسترجاع اللي البرومبت بيستخدمه هو retrieve/retrievalBlock فوق. الدالتين
   دول سطح تاني لنفس الملف: بحث صريح بيرجّع القطع كاملة (بمصدرها وتاريخها
   والكوميت اللي اتأكدنا منه) من غير أي قص، عشان الأدوات والاختبارات تقدر
   تسأل «إيه اللي عندنا عن كذا» وتشوف الالتزامات نفسها.

   الملف كله بيتحمّل على السيرفر مع دالة /api/chat؛ مفيش ولا واحدة من
   الدوال دي بتتبعت للمتصفح في مسار الإنتاج. */

/** بحث في الكوربس: بيرجّع أعلى القطع بترتيب الدرجة، مع بيانات المصدر. */
export function searchCorpus(query, { domain = null, limit = 5, minScore = 0 } = {}) {
  const { chunks, scored, domain: usedDomain } = retrieve(query, {
    domain,
    maxChunks: Math.max(1, limit),
    minScore,
    maxChars: Number.MAX_SAFE_INTEGER,
  });
  return {
    query,
    domain: usedDomain || domain || detectDomain(query),
    count: chunks.length,
    results: chunks.map((chunk) => {
      const hit = scored.find((s) => s.id === chunk.id);
      return {
        id: chunk.id,
        title: chunk.title,
        domain: chunk.domain,
        score: hit ? hit.score : null,
        source: chunk.source,
        date: chunk.date,
        commit: chunk.commit || null,
        path: chunk.path || [],
        routes: chunk.routes || [],
        tags: chunk.tags || [],
        text: chunk.text,
      };
    }),
  };
}

/** إحصاء الكوربس: كام قطعة في كل مجال، وإمتى وآخر كوميت اتقرا منه. */
export function corpusStats() {
  const byDomain = {};
  const commits = new Set();
  const dates = new Set();
  const paths = new Set();
  for (const chunk of CHUNKS) {
    byDomain[chunk.domain] = (byDomain[chunk.domain] || 0) + 1;
    if (chunk.commit) commits.add(chunk.commit);
    if (chunk.date) dates.add(chunk.date);
    for (const p of chunk.path || []) paths.add(String(p).split(':')[0]);
  }
  return {
    total: CHUNKS.length,
    byDomain,
    commits: [...commits],
    dates: [...dates].sort(),
    filesCited: paths.size,
  };
}
