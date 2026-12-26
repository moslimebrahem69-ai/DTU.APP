#!/usr/bin/env node
/**
 * Course lessons and channel avatars for the «كورسات» tab.
 *
 *   npm run refresh:course-meta
 *
 * For every course in src/data/youtubeCourses.json this reads the playlist page
 * and keeps the ordered list of its real lesson titles, then reads each channel
 * once for its display name and avatar. Nothing is invented: a course whose
 * playlist cannot be read keeps no lesson list, and a channel without an avatar
 * is simply absent so the UI can fall back to the subject icon.
 *
 * The run is resumable and time-boxed so it can be re-run safely: it keeps what
 * it already has, works until --budget seconds are gone, and saves as it goes.
 *
 * Output:
 *   public/youtube-lessons.json      (fetched by the app when a course opens)
 *   src/data/courseChannels.json     (course.channel -> name + avatar)
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COURSES = join(ROOT, 'src/data/youtubeCourses.json');
const LESSONS_OUT = join(ROOT, 'public/youtube-lessons.json');
const CHANNELS_OUT = join(ROOT, 'src/data/courseChannels.json');
const CATALOGUE = join(ROOT, 'src/data/youtubeChannels.ts');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const arg = (name, fallback) => {
  const hit = process.argv.find((value) => value.startsWith(`--${name}=`));
  return hit ? Number(hit.split('=')[1]) : fallback;
};
const BUDGET_MS = arg('budget', 80) * 1000;
const started = Date.now();
const left = () => BUDGET_MS - (Date.now() - started);

/* A few courses name their channel instead of giving its handle. */
const HANDLES = {
  'Ahmed Saleh': 'AhmedSalehPLC',
  'Eng Ahmed Nasr': 'ElectroSensei',
  'Learn Engineering Online': 'learnengineeringonline4258',
  'Manar Radwan': 'manar_Elsayed',
  'Sabry Elgammal': 'sabry.elgammal',
};

/* عناوين يوتيوب بتبدأ بوسم زي [Arabic] أو [4K]. بنشيل الوسم اللي في الأول
   بس، وبنسيب أي قوس جزء من اسم الدرس زي [حلقة ١]. */
const TITLE_TAG =
  /^\s*\[(arabic|english|eng|ar|en|عربي|عربى|بالعربي|4k|2k|8k|1080p|720p|hd|fhd|uhd)\]\s*/i;

function cleanTitle(raw) {
  let title = raw;
  while (TITLE_TAG.test(title)) title = title.replace(TITLE_TAG, '');
  /* الوسم بيسيب مسافة في الأول؛ بنشيلها هي بس ومش بنلمس مسافات العنوان نفسه. */
  return title.replace(/^\s+/, '');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function page(url) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'ar,en;q=0.8' }, redirect: 'follow' });
    return res.status === 200 ? res.text() : null;
  } catch {
    return null;
  }
}

function initialData(html) {
  const marker = 'var ytInitialData = ';
  const start = html.indexOf(marker);
  if (start < 0) return null;
  const from = start + marker.length;
  const end = html.indexOf(';</script>', from);
  if (end < 0) return null;
  try {
    return JSON.parse(html.slice(from, end));
  } catch {
    return null;
  }
}

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) walk(item, visit);
    return;
  }
  visit(node);
  for (const key of Object.keys(node)) walk(node[key], visit);
}

async function lessonsOf(playlistId) {
  const html = await page(`https://www.youtube.com/playlist?list=${playlistId}`);
  if (!html) return null;
  const data = initialData(html);
  if (!data) return null;
  const lessons = [];
  const seen = new Set();
  walk(data, (node) => {
    const lockup = node.lockupViewModel;
    if (!lockup || !lockup.contentId || seen.has(lockup.contentId)) return;
    const title = lockup.metadata?.lockupMetadataViewModel?.title?.content;
    if (!title) return;
    seen.add(lockup.contentId);
    lessons.push({ id: lockup.contentId, title: cleanTitle(title) });
  });
  return lessons;
}

async function channelOf(channelKey) {
  const handle = HANDLES[channelKey] ?? channelKey;
  const html = await page(`https://www.youtube.com/@${encodeURIComponent(handle)}`);
  if (!html) return null;
  const data = initialData(html);
  let title = null;
  let avatar = null;
  if (data) {
    walk(data, (node) => {
      const meta = node.channelMetadataRenderer;
      if (!meta) return;
      if (!title && meta.title) title = meta.title;
      if (!avatar && meta.avatar?.thumbnails?.length) {
        const list = meta.avatar.thumbnails;
        avatar = list[list.length - 1].url;
      }
    });
  }
  if (!avatar) return null;
  return { name: (title || channelKey).trim(), avatar: avatar.startsWith('//') ? `https:${avatar}` : avatar };
}

const readJson = async (path, fallback) => {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return fallback;
  }
};

async function cleanExisting() {
  const file = await readJson(LESSONS_OUT, { courses: {} });
  let changed = 0;
  const courses = file.courses ?? {};
  for (const list of Object.values(courses)) {
    for (const lesson of list) {
      const clean = cleanTitle(lesson.title);
      if (clean !== lesson.title) {
        lesson.title = clean;
        changed += 1;
      }
    }
  }
  await writeFile(
    LESSONS_OUT,
    `${JSON.stringify({ ...file, cleanedAt: new Date().toISOString(), courses })}\n`,
    'utf8'
  );
  console.log(`cleaned ${changed} lesson titles`);
}

/* ── صور القنوات في كتالوج «قنوات» ──────────────────────────────────────
   الكتالوج ملف TypeScript مكتوب بإيد، وكل قناة فيه سطر واحد لكل حقل.
   بنقرأ الـid والرابط، بنجيب الصورة الحقيقية من صفحة القناة على يوتيوب،
   وبعدين بنكتب سطر avatar في نفس القناة — من غير ما نلمس أي قناة عندها
   صورة أصلاً، ومن غير ما نزوّر صورة لقناة يوتيوب نفسها مش لاقية لها واحدة.
   الصورة بتتكتب بأكبر مقاس مربع (s900) عشان البلاطة 56px تفضل حادة على
   شاشة التليفون. */

const CATALOGUE_ENTRY = /\{\n\s+id: '([^']*)',([\s\S]*?)\n  \}/g;

/* قنوات يوتيوب نفسها بتحطّ لها صورة حرف بدل صورة حقيقية (قناة فاضية أو
   placeholder). الحرف ده مش وش حد ولا لوجو، فبنسيبها على أيقونة القسم.
   لو القناة بقت لها صورة حقيقية بعدين، بنشيل الـid من هنا. */
const NO_PHOTO = new Set(['jeff-hanson-2014', '21']);

function catalogueEntries(source) {
  const entries = [];
  for (const match of source.matchAll(CATALOGUE_ENTRY)) {
    const [, id, body] = match;
    const url = /url: '([^']*)'/.exec(body)?.[1] ?? null;
    const name = /name: '([^']*)'/.exec(body)?.[1] ?? id;
    entries.push({ id, url, name, hasAvatar: /\n\s+avatar:/.test(body), body, start: match.index, end: match.index + match[0].length });
  }
  return entries;
}

/** أكبر مقاس مربع في يوتيوب بدل الـs176 الافتراضي. */
function largeAvatar(url) {
  if (!url) return url;
  return url.replace(/=s\d+(-[a-z0-9-]+)?$/i, '=s900-c-k-c0x00ffffff-no-rj');
}

/** صورة القناة من صفحتها: بنقرا ytInitialData وناخد آخر thumbnail في الـavatar.
    بعض المدخلات في الكتالوج رابط playlist مش قناة، فبناخد صاحب الـplaylist
    نفسه — هو اللي بيملك القناة اللي البلاطة بتفتحها. */
async function avatarOfChannelUrl(channelUrl) {
  const html = await page(channelUrl);
  if (!html) return null;
  const data = initialData(html);
  if (!data) return null;
  let avatar = null;
  let title = null;
  walk(data, (node) => {
    const meta = node.channelMetadataRenderer;
    if (meta) {
      if (!title && meta.title) title = meta.title;
      if (!avatar && meta.avatar?.thumbnails?.length) {
        const list = meta.avatar.thumbnails;
        avatar = list[list.length - 1].url;
      }
    }
    const owner = node.playlistOwnerRenderer ?? node.videoOwnerRenderer;
    if (!avatar && owner?.thumbnail?.thumbnails?.length) {
      const list = owner.thumbnail.thumbnails;
      avatar = list[list.length - 1].url;
      if (!title) title = owner.title?.runs?.[0]?.text ?? owner.title?.simpleText ?? null;
    }
  });
  /* قناة من غير صورة: يوتيوب مابيرجّعش avatar في الميتاداتا، فبنسيبها
     على أيقونة القسم زي ما هي بدل ما نحطّ وش غلط. */
  if (!avatar) return null;
  return { name: (title || '').trim(), avatar: largeAvatar(avatar.startsWith('//') ? `https:${avatar}` : avatar) };
}

async function fillCatalogueAvatars() {
  const source = await readFile(CATALOGUE, 'utf8');
  const entries = catalogueEntries(source);
  const missing = entries.filter((entry) => !entry.hasAvatar && entry.url && !NO_PHOTO.has(entry.id));
  let filled = 0;
  let none = 0;

  for (const entry of missing) {
    if (left() < 4000) {
      console.log(`  budget out · ${filled} filled so far, re-run to continue`);
      break;
    }
    /* محاولتين: يوتيوب ببيرد أحياناً بصفحة فاضية لو الطلبات ورا بعضها،
       والفاضي مش دليل إن القناة مالهاش صورة. */
    let info = await avatarOfChannelUrl(entry.url);
    if (!info) {
      await sleep(1200);
      info = await avatarOfChannelUrl(entry.url);
    }
    if (!info) {
      none += 1;
      console.log(`  no avatar on youtube for ${entry.name}`);
      await sleep(400);
      continue;
    }
    /* بنكتب على الملف من جديد كل مرة: السكربت بيتوقف في أي لحظة واللي
       اتكتب بيفضل مكتوب. */
    const current = await readFile(CATALOGUE, 'utf8');
    const fresh = catalogueEntries(current).find((item) => item.id === entry.id);
    if (!fresh || fresh.hasAvatar) continue;
    const block = current.slice(fresh.start, fresh.end);
    const patched = block.replace(/(\n\s+)(tags: \[[^\]]*\],)/, `$1$2\n    avatar: '${info.avatar}',`);
    if (patched === block) {
      console.log(`  could not place avatar for ${entry.name}`);
      continue;
    }
    await writeFile(CATALOGUE, current.slice(0, fresh.start) + patched + current.slice(fresh.end), 'utf8');
    filled += 1;
    console.log(`  avatar ${entry.name} -> ${info.name || entry.name}`);
    await sleep(220);
  }

  const after = catalogueEntries(await readFile(CATALOGUE, 'utf8'));
  console.log(
    `${after.filter((entry) => entry.hasAvatar).length}/${after.length} channels have a photo · ${filled} filled this run · ${none} have none on youtube`
  );
}

async function main() {
  if (process.argv.includes('--clean-only')) {
    await cleanExisting();
    return;
  }
  if (process.argv.includes('--channels-only')) {
    await fillCatalogueAvatars();
    return;
  }
  const { courses } = JSON.parse(await readFile(COURSES, 'utf8'));
  const channels = await readJson(CHANNELS_OUT, {});
  const lessonsFile = await readJson(LESSONS_OUT, { courses: {} });
  const lessons = lessonsFile.courses ?? {};

  await mkdir(dirname(LESSONS_OUT), { recursive: true });

  const saveLessons = () =>
    writeFile(
      LESSONS_OUT,
      `${JSON.stringify({ generatedAt: new Date().toISOString(), source: 'scripts/refresh-course-meta.mjs', courses: lessons })}\n`,
      'utf8'
    );

  // channels first: 21 requests, then the playlists
  for (const key of [...new Set(courses.map((course) => course.channel))]) {
    if (channels[key] || left() < 4000) continue;
    const info = await channelOf(key);
    if (info) channels[key] = info;
    else console.log(`  no avatar for ${key}`);
    await writeFile(CHANNELS_OUT, `${JSON.stringify(channels, null, 2)}\n`, 'utf8');
    await sleep(200);
  }

  let done = 0;
  for (const course of courses) {
    if (lessons[course.id]) continue;
    if (left() < 4000) break;
    const list = await lessonsOf(course.id);
    if (list && list.length) {
      lessons[course.id] = list;
      done += 1;
      if (done % 10 === 0) await saveLessons();
    } else {
      console.log(`  no lessons for ${course.id} (${course.title.slice(0, 30)})`);
    }
    await sleep(200);
  }
  await saveLessons();

  const pending = courses.filter((course) => !lessons[course.id]).length;
  const total = Object.values(lessons).reduce((sum, list) => sum + list.length, 0);
  console.log(
    `${Object.keys(channels).length}/21 channels · ${Object.keys(lessons).length}/${courses.length} courses · ${total} lessons · ${pending} pending`
  );

  await fillCatalogueAvatars();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
