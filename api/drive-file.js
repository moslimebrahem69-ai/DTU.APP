// GET /api/drive-file?id=<fileId>          → بايتات الملف نفسه
// GET /api/drive-file?sizes=<id>,<id>,...  → الأحجام بالبايت (حد أقصى ٢٠)
//
// ليه محتاجين الدالة دي؟ درايف بيرجّع access-control-allow-origin على
// رابط التحميل، لكن مش على كل رد (ساعات بيرجّع صفحة تحذير من غير الهيدر)،
// فالمتصفح بيرفض يقرا البايتات. من السيرفر مفيش CORS أصلاً، فبنمرّر الملف
// من عندنا: التطبيق بيقرا البايتات من نفس الأصل، وده اللي بيخلي العارض
// جوه التطبيق شغال والحفظ على الجهاز ممكن.
//
// الرد بيتعمل stream عشان حد حجم رد الدوال (٤.٥ م.ب) ما يقطعش ملف كبير.

import { Readable } from 'node:stream';

const ID_RE = /^[A-Za-z0-9_-]{10,80}$/;
const MAX_SIZES = 20;
const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

function downloadUrl(id) {
  return `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
}

async function upstream(id, method) {
  return fetch(downloadUrl(id), {
    method,
    redirect: 'follow',
    headers: { 'user-agent': UA, 'accept-language': 'ar,en;q=0.8' },
  });
}

async function sizeOf(id) {
  try {
    const res = await upstream(id, 'HEAD');
    if (!res.ok) return 0;
    const type = res.headers.get('content-type') || '';
    if (/text\/html/i.test(type)) return 0;
    const size = Number(res.headers.get('content-length') || 0);
    return Number.isFinite(size) && size > 0 ? size : 0;
  } catch {
    return 0;
  }
}

export default async function handler(req, res) {
  const sizesParam = String(req.query?.sizes || '');

  /* الأحجام: بنسأل درايف عن كل ملف مرة واحدة، والرد بيتكاش عند الحافة */
  if (sizesParam) {
    const ids = sizesParam
      .split(',')
      .map((value) => value.trim())
      .filter((value) => ID_RE.test(value))
      .slice(0, MAX_SIZES);
    if (!ids.length) {
      res.status(400).json({ ok: false, error: 'bad ids' });
      return;
    }
    const sizes = {};
    await Promise.all(
      ids.map(async (id) => {
        sizes[id] = await sizeOf(id);
      })
    );
    res.setHeader('cache-control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.status(200).json({ ok: true, sizes });
    return;
  }

  const id = String(req.query?.id || '');
  if (!ID_RE.test(id)) {
    res.status(400).json({ ok: false, error: 'bad file id' });
    return;
  }

  try {
    if (req.method === 'HEAD') {
      const head = await upstream(id, 'HEAD');
      const length = head.headers.get('content-length');
      const type = head.headers.get('content-type') || 'application/octet-stream';
      if (!head.ok || /text\/html/i.test(type)) {
        res.status(409).json({ ok: false, error: 'drive-html' });
        return;
      }
      if (length) res.setHeader('content-length', length);
      res.setHeader('content-type', type);
      res.status(200).end();
      return;
    }

    const file = await upstream(id, 'GET');
    const type = file.headers.get('content-type') || '';
    if (!file.ok || !file.body) {
      res.status(502).json({ ok: false, error: `drive ${file.status}` });
      return;
    }
    /* صفحة «تأكد إنك عايز تنزّل الملف» بترجع HTML، مش الملف */
    if (/text\/html/i.test(type)) {
      res.status(409).json({ ok: false, error: 'drive-html' });
      return;
    }

    const length = file.headers.get('content-length');
    if (length) res.setHeader('content-length', length);
    res.setHeader('content-type', type || 'application/octet-stream');
    res.setHeader('content-disposition', 'inline');
    res.setHeader('cache-control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.statusCode = 200;
    Readable.fromWeb(file.body).pipe(res);
  } catch (err) {
    if (!res.headersSent) {
      res.status(502).json({ ok: false, error: String(err && err.message ? err.message : err) });
    } else {
      res.end();
    }
  }
}
