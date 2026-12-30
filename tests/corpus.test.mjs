// اختبار كوربس التطبيق + الاسترجاع.
// تشغيل: node tests/corpus.test.mjs   (من غير أي حزم: مش محتاج npm install)
//
// اللي بيتأكد منه:
//   ١. كل قطعة ليها مصدر وتاريخ وكوميت ومسار، والمسار ده موجود في الريبو فعلاً.
//   ٢. المسارات المكتوبة في القطع موجودة في جدول مسارات App.tsx.
//   ٣. أسئلة التطبيق في evals بترجّع القطعة المتوقعة.
//   ٤. سؤال جامعة أو مسألة مادة مش بيرجّع قطع تطبيق (المجال ما بيتسرّبش).
//   ٥. الاسترجاع بيبعت شريحة صغيرة للبرومبت، مش الكوربس كله.
//   ٦. searchCorpus وcorpusStats بيرجّعوا نفس الالتزامات.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_CHUNKS } from '../api/corpus/app.js';
import { CORPUS } from '../api/corpus/index.js';
import { retrieve, retrievalBlock, searchCorpus, corpusStats, detectDomain } from '../api/_retrieval.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0;
const fails = [];
const check = (name, cond, extra = '') => {
  if (cond) { pass++; return; }
  fails.push(`${name} ${extra}`);
};

const fileOf = (p) => String(p).split(':')[0];
const exists = (p) => fs.existsSync(path.join(root, fileOf(p)));

/* ١. شكل القطعة */
const ids = new Set();
for (const c of APP_CHUNKS) {
  check(`id فريد: ${c.id}`, !ids.has(c.id));
  ids.add(c.id);
  check(`domain: ${c.id}`, c.domain === 'app');
  check(`عنوان: ${c.id}`, typeof c.title === 'string' && c.title.length >= 5);
  check(`نص كافي: ${c.id}`, typeof c.text === 'string' && c.text.length >= 80, String(c.text?.length));
  check(`مصدر: ${c.id}`, typeof c.source === 'string' && c.source.length > 0);
  check(`تاريخ ISO: ${c.id}`, /^\d{4}-\d{2}-\d{2}$/.test(c.date || ''));
  check(`كوميت: ${c.id}`, /^[0-9a-f]{7,40}$/.test(c.commit || ''));
  check(`مسار مذكور: ${c.id}`, Array.isArray(c.path) && c.path.length > 0);
  check(`وسوم: ${c.id}`, Array.isArray(c.tags) && c.tags.length > 0);
  for (const p of c.path || []) check(`الملف موجود: ${c.id} -> ${p}`, exists(p));
}

/* ٢. المسارات مقابل App.tsx */
const appTsx = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
const routesInApp = new Set([...appTsx.matchAll(/path="([^"]+)"/g)].map((m) => m[1]));
for (const c of APP_CHUNKS) {
  for (const route of c.routes || []) {
    check(`مسار في App.tsx: ${c.id} -> ${route}`, routesInApp.has(route) || route === '/');
  }
}

/* ٣. أسئلة التطبيق في evals */
const evals = JSON.parse(fs.readFileSync(path.join(root, 'evals/questions.json'), 'utf8'));
const corpusIds = new Set(CORPUS.map((c) => c.id));
for (const item of evals) {
  for (const want of item.chunks || []) check(`قطعة الاختبار موجودة: ${item.id} -> ${want}`, corpusIds.has(want));
}
for (const item of evals.filter((i) => i.type === 'app')) {
  const got = retrieve(item.q, { university: 'delta' }).chunks.map((c) => c.id);
  check(`استرجاع سؤال تطبيق: ${item.id}`, item.chunks.some((c) => got.includes(c)), `got ${got.join(',')}`);
}

/* ٤. المجال ما بيتسرّبش */
const outsideApp = [
  'مصاريف جامعة سمنود كام؟',
  'الحد الأدنى لتنسيق جامعة طيبة كام؟',
  'إزاي أحسب قوة أسطوانة هيدروليكية؟',
  'PID بيتظبط إزاي؟',
  'امتى امتحانات الترم ده؟',
  'نسبة الغياب المسموح كام؟',
  'خريج الميكاترونكس بيشتغل في إيه؟',
];
for (const q of outsideApp) {
  const got = retrieve(q, { university: 'delta' }).chunks;
  check(`مفيش قطع تطبيق في: ${q}`, got.every((c) => c.domain !== 'app'), got.map((c) => c.id).join(','));
}

/* ٥. الشريحة اللي بتروح للبرومبت صغيرة */
const block = retrievalBlock('الماتريال بتاعت المحاضرات فين في التطبيق؟');
check('الشريحة فيها قطع', block.chunks.length > 0 && block.chunks.length <= 4, String(block.chunks.length));
check('الشريحة أصغر من ٤٢٠٠ حرف', block.block.length < 4200, String(block.block.length));
check('الشريحة أقل من نص الكوربس', block.block.length < JSON.stringify(CORPUS).length / 10);
/* الإجابة للطالب من غير أي إحالة: البلوك اللي بيروح للموديل مافيهوش «مصدر:»
   ولا تاريخ، والمصدر والتاريخ بيفضلوا محفوظين جوه القطعة نفسها. */
check('بلوك المقتطفات من غير مصدر ولا تاريخ', !/مصدر:/.test(block.block) && !/2026-/.test(block.block));
check('المصدر والتاريخ محفوظين جوه القطعة', Boolean(block.chunks?.[0]?.source) && Boolean(block.chunks?.[0]?.date));

/* ٦. واجهة البحث والإحصاء */
const found = searchCorpus('لوحة الإدارة والتحليلات', { domain: 'app', limit: 3 });
check('searchCorpus بيرجّع نتايج', found.count > 0);
check('searchCorpus معاه مسار وكوميت', found.results.every((r) => r.path.length > 0 && r.commit));
check('detectDomain بيعرف التطبيق', detectDomain('فين الإعدادات؟') === 'app');
check('detectDomain ما بيغلطش في الجامعة', detectDomain('مصاريف جامعة طيبة') === 'universities');
const stats = corpusStats();
check('corpusStats فيه ٤ مجالات', Object.keys(stats.byDomain).length === 4, JSON.stringify(stats.byDomain));
check('corpusStats مجموع صح', stats.total === CORPUS.length, `${stats.total} vs ${CORPUS.length}`);

console.log(`\nكوربس التطبيق: ${APP_CHUNKS.length} قطعة · الكوربس كله: ${CORPUS.length} قطعة`);
console.log(`${pass} نجح, ${fails.length} فشل`);
for (const f of fails) console.log('FAIL', f);
process.exit(fails.length ? 1 : 0);
