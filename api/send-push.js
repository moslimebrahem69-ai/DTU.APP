// POST /api/send-push  ->  { ok, sent, failed, pruned, total }
//
// بيقرا صف من push_outbox (اللي اتعمل من تريجر على trainings/announcements
// أو من لوحة الأدمن)، بياخد اشتراكات الطلبة، ويبعت لكل واحد إشعار ويب.
//
// المفتاح الخاص لـ VAPID عايش في متغيرات Vercel (VAPID_PRIVATE_KEY) ومش
// بيوصل للمتصفح أبداً. المفتاح العام لازم يطابق اللي في src/lib/vapid.ts
// و public/push-sw.js، وإلا خدمات البوش بترد 403.
//
// مفيش سر مشترك هنا: الدالة بتقدر تبعت بس لو معاها id و secret صف موجود
// في push_outbox، وده اللي بيمنع أي حد يعمل POST ويبعت إشعارات للناس.
import webpush from 'web-push';

const SUPABASE_URL = 'https://plludqwzpgzkrdbdpslb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DxlXuiO0PXSc32i5L5UMzA_SzeWmnGy';
const VAPID_PUBLIC_KEY =
  'BFfuXJS8BReC2gTLTyI2iiO1-WTBwjKlsa6Z5B9ZH8VzwdwNfeOChTvBRIjWuGRUr7BHqdmHs3OE04rJF0cSzXo';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:moslimebrahem69@gmail.com';

const CHUNK = 20;
const TTL_SECONDS = 60 * 60 * 12;

export const config = { maxDuration: 60 };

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
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (req.method === 'GET') {
    // فحص سريع بعد النشر: هل المفتاح موجود؟ (مش بيطبع المفتاح نفسه)
    return res.status(200).json({
      ok: true,
      vapid_private_key: Boolean(privateKey),
      vapid_public_key_tail: VAPID_PUBLIC_KEY.slice(-8),
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  if (!privateKey) {
    return res.status(500).json({ ok: false, error: 'VAPID_PRIVATE_KEY_missing' });
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch {
      payload = null;
    }
  }

  const outboxId = payload && payload.outbox_id;
  const secret = payload && payload.secret;
  if (typeof outboxId !== 'string' || !/^[0-9a-f-]{36}$/i.test(outboxId) || typeof secret !== 'string' || !secret) {
    return res.status(400).json({ ok: false, error: 'bad_request' });
  }

  let claim;
  try {
    claim = await rpc('push_claim', { p_id: outboxId, p_secret: secret });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'claim_failed', detail: String(err.message).slice(0, 200) });
  }

  if (!claim) {
    // اتبعت قبل كده، أو الـ id/secret غلط، أو الدالة اتنادت مرتين.
    return res.status(200).json({ ok: true, skipped: true });
  }

  const targets = Array.isArray(claim.targets) ? claim.targets : [];
  const notification = JSON.stringify({
    title: claim.title || 'منصة DTU',
    body: claim.body || '',
    url: claim.url || '/',
    type: claim.type || 'announcement',
    tag: `dtu-${outboxId}`,
  });

  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, privateKey);

  let sent = 0;
  const failed = [];
  const dead = [];

  for (let i = 0; i < targets.length; i += CHUNK) {
    const batch = targets.slice(i, i + CHUNK);
    const results = await Promise.allSettled(
      batch.map((t) =>
        webpush.sendNotification(
          { endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } },
          notification,
          { TTL: TTL_SECONDS, urgency: 'high' }
        )
      )
    );

    results.forEach((result, index) => {
      const target = batch[index];
      if (result.status === 'fulfilled') {
        sent += 1;
        return;
      }
      const statusCode = result.reason && result.reason.statusCode;
      // 404/410 = الاشتراك انتهى فعلاً (الطالب شال التطبيق أو مسح البيانات)
      if (statusCode === 404 || statusCode === 410) {
        dead.push(target.endpoint);
      } else {
        failed.push({ statusCode: statusCode || 0, endpoint: String(target.endpoint).slice(0, 60) });
      }
    });
  }

  const summary = { sent, failed: failed.length, pruned: dead.length, total: targets.length };

  try {
    await rpc('push_finish', {
      p_id: outboxId,
      p_secret: secret,
      p_result: summary,
    });
    if (dead.length) {
      await rpc('push_prune', { p_id: outboxId, p_secret: secret, p_endpoints: dead });
    }
  } catch (err) {
    // الإرسال تم؛ تسجيل النتيجة فشل مش سبب نرجع 500
    console.error('send-push bookkeeping failed', err.message);
  }

  return res.status(200).json({ ok: true, ...summary });
}
