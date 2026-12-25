// GET /api/drive-folder?id=<folderId>[&depth=2]
//
// Lists a public Google Drive folder without any credential: Drive's own
// folder-view page (embeddedfolderview) renders the entries as HTML, so we
// fetch it server side and hand back clean JSON. The browser cannot do this
// itself because that page sends no CORS header.
//
// Cached at the edge for ten minutes: the list stays current without hitting
// Google on every page load, and a failure is never cached.

const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

const MAX_ENTRIES = 200;
const FOLDER_RE = /^[A-Za-z0-9_-]{10,80}$/;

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

function parseEntries(html) {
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

async function listFolder(folderId) {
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

export default async function handler(req, res) {
  const id = String(req.query?.id || '');
  const depth = Math.min(2, Math.max(1, Number(req.query?.depth || 1)));

  if (!FOLDER_RE.test(id)) {
    res.status(400).json({ ok: false, error: 'bad folder id' });
    return;
  }

  try {
    const root = await listFolder(id);
    const out = { ok: true, id, title: root.title, entries: root.entries };

    if (depth === 2) {
      out.entries = await Promise.all(
        root.entries.map(async (entry) => {
          if (entry.kind !== 'folder') return entry;
          try {
            const sub = await listFolder(entry.id);
            return { ...entry, entries: sub.entries };
          } catch {
            /* الفولدر اللي مش بيتقرأ بنقوله بصراحة بدل ما نسيبه فاضي */
            return { ...entry, entries: [], failed: true };
          }
        })
      );
    }

    res.setHeader('cache-control', 'public, s-maxage=600, stale-while-revalidate=1800');
    res.status(200).json(out);
  } catch (err) {
    res.setHeader('cache-control', 'no-store');
    res.status(502).json({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
