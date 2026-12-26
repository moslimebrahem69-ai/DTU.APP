import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const ROOT = '/tmp/hb';
const SQL = `${ROOT}/docs/sql/drive-watch.sql`;

/* الترجم من TS لـJS عشان نقدر نقرا نفس الكتالوج اللي التطبيق بيقراه،
   من غير ما نعيد كتابة أي معرّف بإيدنا. */
const bundled = await build({
  entryPoints: [`${ROOT}/src/data/collegeData.ts`],
  bundle: true,
  format: 'esm',
  write: false,
  platform: 'neutral',
});
const code = bundled.outputFiles[0].text;
const mod = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);

const SETS = [
  { key: 'year1:mechatronics', year: 'الفرقة الأولى', dept: 'ميكاترونكس', courses: mod.year1MechatronicsCourses },
  { key: 'year1:renewable', year: 'الفرقة الأولى', dept: 'طاقة متجددة', courses: mod.year1RenewableCourses },
  { key: 'year2:mechatronics', year: 'الفرقة الثانية', dept: 'ميكاترونكس', courses: mod.year2MechatronicsCourses },
  { key: 'year3:mechatronics', year: 'الفرقة الثالثة', dept: 'ميكاترونكس', courses: mod.year3MechatronicsCourses },
];

const FOLDER = /drive\.google\.com\/drive\/folders\/([A-Za-z0-9_-]{10,80})/;
const rows = new Map();

for (const set of SETS) {
  for (const semester of Object.values(set.courses || {})) {
    for (const course of semester) {
      for (const material of course.materials || []) {
        const hit = FOLDER.exec(material.url || '');
        if (!hit) continue;
        const id = hit[1];
        if (rows.has(id)) continue;
        rows.set(id, {
          folder_id: id,
          label: material.name,
          course: course.name,
          where: `${set.year} · ${set.dept}`,
        });
      }
    }
  }
}

const list = [...rows.values()];
const esc = (s) => String(s).replace(/'/g, "''");
const values = list
  .map((r) => `  ('${r.folder_id}', '${esc(r.label)}', '${esc(r.course)}')`)
  .join(',\n');

const sql = await readFile(SQL, 'utf8');
const START = '-- SEED:START';
const END = '-- SEED:END';
const startAt = sql.indexOf(START);
const endAt = sql.indexOf(END);
if (startAt < 0 || endAt < 0) throw new Error('seed markers missing in drive-watch.sql');

const block = `${START}
-- متولّد · ${list.length} فولدر · من src/data/collegeData.ts
insert into public.drive_watch (folder_id, label, course) values
${values}
on conflict (folder_id) do nothing;
${END}`;

await writeFile(SQL, sql.slice(0, startAt) + block + sql.slice(endAt + END.length), 'utf8');

const perCourse = new Map();
for (const r of list) perCourse.set(r.course, (perCourse.get(r.course) ?? 0) + 1);
console.log(`folders: ${list.length}`);
console.log(`courses: ${perCourse.size}`);
console.log(`by where:`);
const byWhere = new Map();
for (const r of list) byWhere.set(r.where, (byWhere.get(r.where) ?? 0) + 1);
for (const [k, v] of byWhere) console.log(`  ${k}: ${v}`);
await writeFile('/tmp/seed-rows.json', JSON.stringify(list, null, 1));
