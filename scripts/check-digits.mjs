/* بوابة الأرقام: التطبيق كله بأرقام إنجليزي (0-9).
   السكربت بيمشي على src كلها وبيفشّل البناء لو لقى رقم عربي أو فارسي أو
   علامة نسبة عربية. يعني الرجوع للأرقام العربية محتاج تعديل الملف ده نفسه،
   مش سطر في شاشة. */
import fs from 'node:fs';
import path from 'node:path';

const BAD = /[\u0660-\u0669\u06F0-\u06F9\u066A\u066B\u066C]/;
const ROOT = path.resolve(process.cwd(), 'src');
const hits = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!/\.(ts|tsx|json|css)$/.test(entry.name)) continue;
    const lines = fs.readFileSync(full, 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (BAD.test(line)) hits.push(`${path.relative(process.cwd(), full)}:${i + 1}: ${line.trim().slice(0, 90)}`);
    });
  }
}

walk(ROOT);

if (hits.length) {
  console.error('أرقام عربية في الكود — التطبيق كله بأرقام إنجليزي:');
  for (const hit of hits.slice(0, 40)) console.error('  ' + hit);
  console.error(`الإجمالي: ${hits.length}`);
  process.exit(1);
}
console.log('check-digits: كل الأرقام إنجليزي');
