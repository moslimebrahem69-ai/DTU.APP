#!/usr/bin/env node
/**
 * Refresh the course catalogue used by the «كورسات» tab.
 *
 *   npm run refresh:courses
 *
 * A course here is a real YouTube playlist from a channel the app already
 * trusts. For each source channel the script reads the channel's playlist
 * shelves (popular first, then newest), paging the shelf so channels with a big
 * catalogue give all of their playlists, then opens every playlist to confirm it
 * still exists, to read its real title and video count, and to check that the
 * playlist really belongs to that channel. Anything off topic is dropped.
 *
 * Output: src/data/youtubeCourses.json (committed, because the browser cannot
 * call youtube.com cross-origin). Node 18+, no dependencies.
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = join(ROOT, 'src/data/youtubeCourses.json');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const MAX_PER_CHANNEL = 40;
const MIN_VIDEOS = 5;
const MAX_PAGES = 5;
const DENY = /آراء|أسئلة|متابعين|q&a|testimonial|ترشيحات/i;

/** channel handle, department, and the subjects its playlists may serve. */
const SOURCES = [
  {
    handle: 'ElzeroWebSchool',
    dept: 'it',
    subjects: [
      { re: /html/i, subject: 'HTML وبناء صفحات الويب' },
      { re: /css/i, subject: 'CSS وتنسيق الواجهات' },
      { re: /java\s*script|javascript|\bjs\b/i, subject: 'JavaScript' },
      { re: /react/i, subject: 'React' },
      { re: /node/i, subject: 'Node.js' },
      { re: /c\+\+/i, subject: 'C++ (مادة البرمجة)' },
      { re: /python/i, subject: 'Python' },
      { re: /git/i, subject: 'Git وإدارة النسخ' },
      { re: /php|mysql|database/i, subject: 'PHP وقواعد البيانات' },
      { re: /bootstrap|sass|tailwind/i, subject: 'تصميم واجهات' },
    ],
  },
  { handle: 'Shabakat.Belarabi', dept: 'it', subjects: [{ re: /شبك|انترنت|إنترنت|راوتر|network|ccna|arp/i, subject: 'الشبكات' }] },
  { handle: 'PLCinArabic', dept: 'mechatronics', subjects: [{ re: /plc|tia|تحكم|hmi/i, subject: 'المتحكم المنطقي المبرمج (PLC)' }] },
  { handle: 'HydraulicsArabic', dept: 'mechatronics', subjects: [{ re: /هيدرول|نيومات|صمام|مضخ|hydraul|pneum|valve|pump/i, subject: 'تطبيقات النيوماتيك والهيدروليك' }] },
  { handle: 'NeuroMech-d2j', dept: 'mechatronics', subjects: [{ re: /ميكاترون|electronics|الكترون|arduino|اردوينو|control|تحكم/i, subject: 'أساسيات الميكاترونكس والإلكترونيات' }] },
  { handle: 'KroNtonRobotics', dept: 'mechatronics', subjects: [{ re: /ros|robot|روبوت|slam|nav2/i, subject: 'Robotics' }] },
  { handle: 'Mr.Mohamed-Technology', dept: 'mechatronics', subjects: [{ re: /plc|كنترول|تحكم|كلاسيك|حماي/i, subject: 'التحكم الآلي والكلاسيك كنترول' }] },
  { handle: 'hvacbl3raby', dept: 'hvac', subjects: [{ re: /تبريد|تكييف|شيلر|ضاغط|hvac|chiller/i, subject: 'التبريد والتكييف' }] },
  { handle: 'mediaboxism', dept: 'hvac', subjects: [{ re: /تبريد|تكييف|hvac|chiller|refrigerat/i, subject: 'التبريد والتكييف' }] },
  { handle: 'MahmoudAhmed-yp2nk', dept: 'hvac', subjects: [{ re: /تبريد|تكييف|hvac|chiller|refrigerat/i, subject: 'التبريد والتكييف' }] },
  { handle: 'elmohands123', dept: 'hvac', subjects: [{ re: /تبريد|تكييف|hvac|chiller|refrigerat/i, subject: 'التبريد والتكييف' }] },
  { handle: 'AlaaAutoElectric', dept: 'autotronics', subjects: [{ re: /سيار|كهرب|تكييف|محرك|auto/i, subject: 'كهرباء السيارات' }] },
  { handle: 'enghesham2011', dept: 'manufacturing', subjects: [{ re: /سوليد|solidworks/i, subject: '3D CAD (SolidWorks)' }, { re: /nx/i, subject: 'Siemens NX' }, { re: /اوتوكاد|autocad/i, subject: 'AutoCAD' }] },
  { handle: 'cncprosolutions', dept: 'manufacturing', subjects: [{ re: /cnc|mastercam|خراط|ماستركام|تصنيع/i, subject: 'CNC Technology' }] },
  { handle: 'abdalkareemabusal', dept: 'renewable', subjects: [{ re: /pv|شمس|solar|انفرتر|inverter|pvsyst/i, subject: 'تصميم منظومات الطاقة الشمسية' }] },
  { handle: 'Mohamed_ibrahim390', dept: 'renewable', subjects: [{ re: /pv|شمس|solar|انفرتر|inverter|pvsyst/i, subject: 'تصميم منظومات الطاقة الشمسية' }] },
  { handle: 'Eng.Abd_Elraheem', dept: 'renewable', subjects: [{ re: /pv|شمس|solar|انفرتر|inverter|pvsyst/i, subject: 'تصميم منظومات الطاقة الشمسية' }] },
  { handle: 'taqaacademy', dept: 'renewable', subjects: [{ re: /pv|شمس|solar|انفرتر|inverter|pvsyst/i, subject: 'تصميم منظومات الطاقة الشمسية' }] },
  { handle: 'Hatem_elHawary2', dept: 'renewable', subjects: [{ re: /pv|شمس|solar|انفرتر|inverter|pvsyst/i, subject: 'تصميم منظومات الطاقة الشمسية' }] },
  { handle: 'ZAmericanEnglish', dept: 'general', subjects: [{ re: /english|انجل|انجليز|grammar|vocab|listening|speaking/i, subject: 'انجليزي لكل الأقسام' }] },
];

const get = async (url, method = 'GET') => {
  const response = await fetch(url, { method, headers: { 'user-agent': UA, 'accept-language': 'ar,en;q=0.8' }, redirect: 'follow' });
  return { status: response.status, text: method === 'HEAD' ? '' : await response.text() };
};

const decode = (value) =>
  value.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

const idsIn = (text) => [...new Set([...text.matchAll(/"playlistId":"(PL[\w-]{30,})"/g)].map((m) => m[1]))];

/** Playlist ids from the popular and newest shelves, following the shelf continuation. */
async function playlistsOf(handle) {
  const ids = [];
  for (const suffix of ['?view=1&sort=p', '?view=1&sort=dd']) {
    const { status, text } = await get(`https://www.youtube.com/@${handle}/playlists${suffix}`);
    if (status !== 200) continue;
    for (const id of idsIn(text)) if (!ids.includes(id)) ids.push(id);

    const key = (text.match(/"INNERTUBE_API_KEY":"([^"]+)"/) || [])[1];
    const clientVersion = (text.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/) || [])[1];
    let token = (text.match(/"continuationCommand":\{"token":"([^"]+)"/) || [])[1];
    let page = 0;
    while (key && clientVersion && token && page < MAX_PAGES) {
      page += 1;
      const response = await fetch(`https://www.youtube.com/youtubei/v1/browse?key=${key}&prettyPrint=false`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'user-agent': UA, 'accept-language': 'ar' },
        body: JSON.stringify({
          context: { client: { clientName: 'WEB', clientVersion, hl: 'ar', gl: 'EG' } },
          continuation: token,
        }),
      });
      if (!response.ok) break;
      const body = await response.text();
      for (const id of idsIn(body)) if (!ids.includes(id)) ids.push(id);
      const tokens = [...body.matchAll(/"continuationCommand":\{"token":"([^"]+)"/g)].map((m) => m[1]);
      token = tokens.length ? tokens[tokens.length - 1] : null;
      if (token === undefined) break;
    }
    if (ids.length >= MAX_PER_CHANNEL) break;
  }
  return ids.slice(0, MAX_PER_CHANNEL);
}

/** Real title, video count and owner of a playlist, straight from its page. */
async function readPlaylist(playlistId) {
  const { status, text } = await get(`https://www.youtube.com/playlist?list=${playlistId}`);
  if (status !== 200) return null;
  const title = decode((text.match(/<meta property="og:title" content="([^"]*)"/) || [])[1] || '').trim();
  const owner = (text.match(/"canonicalBaseUrl":"\/(@[\w.-]+)"/) || [])[1] || '';
  const countMatch =
    text.match(/"stats":\[\{"runs":\[\{"text":"([^"]+)"/) ||
    text.match(/"videoCountText":\{"runs":\[\{"text":"([^"]+)"/) ||
    text.match(/([0-9,]+)\s*(?:فيديو|videos)/);
  const videos = Number(String(countMatch?.[1] ?? '').replace(/[^\d]/g, '')) || 0;
  if (!title || title.endsWith('YouTube')) return null;
  // First video of the playlist: its real thumbnail is the card image, since a
  // playlist has no thumbnail of its own.
  const firstVideo =
    (text.match(/"contentId":"([A-Za-z0-9_-]{11})"/) || text.match(/"videoId":"([A-Za-z0-9_-]{11})"/) || [])[1] || '';
  return { title, owner, videos, firstVideo };
}

/** أعلى جودة صورة موجودة فعلًا لهذا الفيديو. */
async function thumbFor(videoId) {
  for (const name of ['maxresdefault', 'sddefault', 'hqdefault']) {
    const { status } = await get(`https://i.ytimg.com/vi/${videoId}/${name}.jpg`, 'HEAD');
    if (status === 200) return `https://i.ytimg.com/vi/${videoId}/${name}.jpg`;
  }
  return undefined;
}

async function main() {
  const courses = [];
  const skipped = [];

  for (const source of SOURCES) {
    const ids = await playlistsOf(source.handle);
    if (ids.length === 0) {
      skipped.push({ handle: source.handle, reason: 'no playlists on the channel page' });
      continue;
    }
    for (const playlistId of ids) {
      const info = await readPlaylist(playlistId);
      if (!info) {
        skipped.push({ handle: source.handle, playlistId, reason: 'playlist page had no title' });
        continue;
      }
      if (info.owner && info.owner.toLowerCase() !== `@${source.handle.toLowerCase()}`) {
        skipped.push({ handle: source.handle, playlistId, reason: `owned by ${info.owner}` });
        continue;
      }
      if (DENY.test(info.title)) {
        skipped.push({ handle: source.handle, playlistId, reason: 'not a course' });
        continue;
      }
      const subject = source.subjects.find((entry) => entry.re.test(info.title));
      if (!subject) {
        skipped.push({ handle: source.handle, playlistId, reason: `off topic: ${info.title.slice(0, 40)}` });
        continue;
      }
      if (info.videos < MIN_VIDEOS) {
        skipped.push({ handle: source.handle, playlistId, reason: `only ${info.videos} videos` });
        continue;
      }
      if (courses.some((course) => course.id === playlistId)) continue;
      courses.push({
        id: playlistId,
        title: info.title,
        channel: source.handle,
        dept: source.dept,
        subject: subject.subject,
        videos: info.videos,
        url: `https://www.youtube.com/playlist?list=${playlistId}`,
        thumbnail: info.firstVideo ? await thumbFor(info.firstVideo) : undefined,
      });
    }
  }

  /* نفس البلاي ليست ممكن تيجي من أكتر من مادة: من غير الفلتر ده الكارت بيتكرر في الشبكة. */
  const unique = [];
  const seenIds = new Set();
  for (const course of courses) {
    if (seenIds.has(course.id)) continue;
    seenIds.add(course.id);
    unique.push(course);
  }
  const payload = { generatedAt: new Date().toISOString(), source: 'scripts/refresh-courses.mjs', courses: unique, skipped };
  await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`${unique.length} courses -> ${OUTPUT}`);
  const byDept = courses.reduce((acc, course) => ({ ...acc, [course.dept]: (acc[course.dept] ?? 0) + 1 }), {});
  console.log('by department:', JSON.stringify(byDept));
  for (const s of skipped) console.log(`  skipped ${s.handle} ${s.playlistId ?? ''} - ${s.reason}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
