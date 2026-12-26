// قارئ فولدرات Google Drive من غير أي صلاحيات.
//
// نفس الطريقة اللي /api/drive-folder بيستخدمها: صفحة embeddedfolderview
// بترجّع الملفات كـ HTML، فبنقراها من السيرفر ونحوّلها JSON. الكود هنا
// نسخة مستقلة عشان مراقب الماتريال ما يعتمدش على دالة تانية ممكن تتغير.

const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

const MAX_ENTRIES = 300;

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)));
}

export function parseEntries(html) {
  const chunks = html.split('class="flip-entry"').slice(1);
  const entries = [];

  for (const chunk of chunks) {
    const idMatch = chunk.match(/id="entry-([A-Za-z0-9_-]+)"/);
    const titleMatch = chunk.match(/<div class="flip-entry-title">([^<]*)<\/div>/);
    if (!idMatch || !titleMatch) continue;

    const hrefMatch = chunk.match(/href="([^"]+)"/);
    const href = hrefMatch ? decodeEntities(hrefMatch[1]) : '';
    const name = decodeEntities(titleMatch[1]).trim();
    if (!name) continue;

    entries.push({
      id: idMatch[1],
      name,
      kind: href.includes('/folders/') ? 'folder' : 'file',
    });
    if (entries.length >= MAX_ENTRIES) break;
  }

  return entries;
}

export async function listFolder(folderId) {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  const res = await fetch(url, {
    headers: { 'user-agent': UA, 'accept-language': 'ar,en;q=0.8' },
  });
  if (!res.ok) throw new Error(`drive ${res.status}`);
  const html = await res.text();
  const titleMatch = html.match(/<title>([^<]*)<\/title>/);
  const title = titleMatch ? decodeEntities(titleMatch[1]).trim() : '';
  return { title, entries: parseEntries(html) };
}
