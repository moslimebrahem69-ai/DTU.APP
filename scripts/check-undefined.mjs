/* بوابة الأسماء الناقصة: البناء بيمشي على tsc وبيوقف بس على الأخطاء اللي
   بتكسر التطبيق وقت التشغيل — اسم مستخدم من غير تعريف (TS2304)، أو متغير
   مستخدم قبل تعريفه (TS2448/TS2454).
   السبب: vite بيبني من غير type-check، فسطر زي greetEngineer من غير import
   بيعدّي البناء ويكسر الصفحة عند الطالب. باقي أخطاء الـtsc (imports مش
   مستخدمة وغيرها) مش بتوقف البناء. */
import { execSync } from 'node:child_process';

const FATAL = /error TS(2304|2448|2454):/;
let out = '';
try {
  out = execSync('npx tsc --noEmit -p tsconfig.app.json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (error) {
  out = `${error.stdout ?? ''}${error.stderr ?? ''}`;
}

const fatal = out.split('\n').filter((line) => FATAL.test(line));
if (fatal.length) {
  console.error('أسماء ناقصة أو مستخدمة قبل تعريفها — دي بتكسر الصفحة وقت التشغيل:');
  for (const line of fatal.slice(0, 20)) console.error('  ' + line.trim());
  process.exit(1);
}
console.log('check-undefined: مفيش أسماء ناقصة');
