// POST /api/scan-drive  ->  { ok, scanned, results }
//
// مراقب الماتريال: بيستقبل من الجدولة دفعة فولدرات (بالدور، الأقدم فحصاً
// الأول) ومعاها سرّ الفحص، بيقرا كل فولدر من Google، وبيبلّغ قاعدة البيانات
// بالملفات اللي شافها. الدفعة نفسها بتتسحب في قاعدة البيانات مش هنا، والسر
// لازم يطابق اللي في drive_watch_secret وإلا الدالة بترفض من غير ما تكتب حاجة.
// القرار كله في الدالة drive_watch_apply: هي اللي بتقرر إيه الجديد، وهي اللي
// بتكتب صف في push_outbox، والتريجر بتاعه هو اللي بيبعت. مفيش مسار إرسال تاني.
//
// أول فحص لأي فولدر بيسجّل اللي موجود كله من غير ما يبعت حاجة، عشان تشغيل
// المراقب ما يبقاش سبب في مئات الإشعارات القديمة.
//
// لو Google ردّت بخطأ أو الصفحة اتغيّر شكلها، الفولدر بيسكت وعدّاد الفشل
// بيزيد، ومفيش إشعار بيتبعت على التخمين.
import { listFolder } from './_drive.js';

const SUPABASE_URL = 'https://plludqwzpgzkrdbdpslb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DxlXuiO0PXSc32i5L5UMzA_SzeWmnGy';

const BATCH = 12;
/* الجدولة في Vercel (أو نداء التطبيق) مش بتبعث دفعة جاهزة، فالسيرفر نفسه
   بيسحب الدفعة بالدور من drive_watch. ده محتاج مفتاح الخدمة، ولو مش موجود
   بنرجع للمسار القديم اللي pg_cron بيستخدمه. */
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
/* مفتاح الخدمة ممكن ييجي مع الطلب من الجدولة (GitHub Actions) بدل ما يتخزن
   في إعدادات Vercel — الطلب ده سيرفر لسيرفر، والمفتاح نفسه هو التصريح. */
const keyFromRequest = (req) => {
  const header = req.headers['x-watch-key'];
  const value = Array.isArray(header) ? header[0] : header;
  return typeof value === 'string' ? value.trim() : '';
};
const CRON_SECRET = (process.env.CRON_SECRET || '').trim();
/* نفس شكل معرّف فولدر Drive اللي /api/drive-folder بيتأكد منه: أي حاجة تانية
   بتتخطى بدل ما نعمل طلب لـGoogle على معرّف بايظ. */
const FOLDER_ID = /^[A-Za-z0-9_-]{10,80}$/;
const PAUSE_MS = 250;

export const config = { maxDuration: 60 };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

async function rpc(name, body) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify(body || {}),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${name} ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

/* نداء إداري: بيقيس الإعداد من غير ما يكشف أي مفتاح. */
function adminConfig() {
  return {
    service_role: Boolean(SERVICE_KEY),
    cron_secret: Boolean(CRON_SECRET),
  };
}

async function serviceCall(path, init = {}, key = SERVICE_KEY) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} ${res.status}: ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}

export default async function handler(req, res) {
  /* جدولة Vercel بتضرب GET ومعاها هيدر x-vercel-cron، فبندخل من هنا على
     نفس مسار الفحص بدل ما يبقى فيه إندبوينت تاني. */
  const isCronGet = req.method === 'GET' && Boolean(req.headers['x-vercel-cron']);
  if (req.method === 'GET' && !isCronGet) {
    return res.status(200).json({ ok: true, ...adminConfig() });
  }
  if (req.method !== 'POST' && !isCronGet) {
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const body = isCronGet
    ? { mode: 'cron' }
    : typeof req.body === 'string'
      ? safeJson(req.body)
      : req.body || {};
  let token = typeof body.token === 'string' ? body.token : '';
  let claimed = Array.isArray(body.folders) ? body.folders : [];

  /* ── المسار الجديد: السيرفر بيسحب الدفعة بنفسه ───────────────────────────
     بيشتغل من جدولة Vercel (هيدر الكرون) أو من نداء التطبيق عند الفتح
     (mode=client، ٣ فولدرات بس عشان ما يبقاش حمل على Google). */
  const suppliedKey = keyFromRequest(req);
  const dbKey = suppliedKey || SERVICE_KEY;
  const wantsClaim = body.mode === 'cron' || body.mode === 'client' || !claimed.length;
  if (wantsClaim) {
    if (!dbKey) {
      return res.status(503).json({ ok: false, error: 'no_service_key', ...adminConfig() });
    }
    const isCron =
      Boolean(req.headers['x-vercel-cron']) ||
      (CRON_SECRET && token === CRON_SECRET) ||
      Boolean(suppliedKey);
    const isClient = body.mode === 'client';
    if (!isCron && !isClient) {
      return res.status(401).json({ ok: false, error: 'not_authorized', ...adminConfig() });
    }
    try {
      const secret = await serviceCall('drive_watch_secret?select=token&limit=1', {}, dbKey);
      token = Array.isArray(secret) && secret[0] ? secret[0].token : '';
      if (!token) return res.status(503).json({ ok: false, error: 'no_secret_row' });
      const asked = Number(body.limit);
      const limit = isClient ? 3 : Number.isFinite(asked) && asked > 0 ? Math.min(30, asked) : 24;
      const batch = await serviceCall(
        'rpc/drive_watch_claim',
        { method: 'POST', body: JSON.stringify({ p_limit: limit }) },
        dbKey
      );
      claimed = Array.isArray(batch) ? batch : [];
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err.message || err).slice(0, 200) });
    }
  }

  if (!token) {
    return res.status(401).json({ ok: false, error: 'missing_token' });
  }
  const folders = claimed
    .filter((folder) => folder && typeof folder.folder_id === 'string' && FOLDER_ID.test(folder.folder_id))
    .slice(0, BATCH);
  const results = [];

  for (const folder of folders) {
    const folderId = folder.folder_id;
    try {
      const { entries } = await listFolder(folderId);
      const files = entries
        .filter((e) => e.kind === 'file')
        .map((e) => ({ id: e.id, name: e.name }));

      /* فولدر فاضي فجأة: ممكن يكون فاضي فعلاً، وممكن Google غيّرت الـHTML.
         في الحالتين مفيش إشعار، بس بنسجّل الحالة عشان تبان في الأدمن. */
      const applied = await rpc('drive_watch_apply', {
        p_token: token,
        p_folder_id: folderId,
        p_ok: true,
        p_error: files.length === 0 ? 'empty_list' : null,
        p_files: files,
      });
      results.push({ folder: folderId, files: files.length, applied });
    } catch (err) {
      const message = String((err && err.message) || err).slice(0, 300);
      try {
        await rpc('drive_watch_apply', {
          p_token: token,
          p_folder_id: folderId,
          p_ok: false,
          p_error: message,
          p_files: [],
        });
      } catch {
        /* لو حتى التسجيل فشل، منكملش الفولدر ده ونروح للي بعده */
      }
      results.push({ folder: folderId, error: message });
    }

    await sleep(PAUSE_MS);
  }

  return res.status(200).json({ ok: true, scanned: results.length, results });
}
