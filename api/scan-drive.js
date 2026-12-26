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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const body = typeof req.body === 'string' ? safeJson(req.body) : req.body || {};
  const token = typeof body.token === 'string' ? body.token : '';
  if (!token) {
    return res.status(401).json({ ok: false, error: 'missing_token' });
  }

  const claimed = Array.isArray(body.folders) ? body.folders : [];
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
