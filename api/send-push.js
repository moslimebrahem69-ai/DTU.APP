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
import crypto from 'node:crypto';
import webpush from 'web-push';
import { countByStatus, endpointsToPrune, isDeadStatus } from './_push-classify.js';

const SUPABASE_URL = 'https://plludqwzpgzkrdbdpslb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DxlXuiO0PXSc32i5L5UMzA_SzeWmnGy';
const VAPID_PUBLIC_KEY =
  'BFfuXJS8BReC2gTLTyI2iiO1-WTBwjKlsa6Z5B9ZH8VzwdwNfeOChTvBRIjWuGRUr7BHqdmHs3OE04rJF0cSzXo';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:moslimebrahem69@gmail.com';

const CHUNK = 20;
const TTL_SECONDS = 60 * 60 * 12;

export const config = { maxDuration: 60 };

/** المفتاح العام اللي المفروض يطلع من المفتاح الخاص. لو الاتنين مش متطابقين،
 *  كل إرسال بيرجع 403 والسبب مش بيبان في أي لوج. الحساب ده هو الفحص. */
function derivePublicKey(privateKeyB64) {
  try {
    const raw = Buffer.from(privateKeyB64, 'base64url');
    if (raw.length !== 32) return null;
    const ecdh = crypto.createECDH('prime256v1');
    ecdh.setPrivateKey(raw);
    return ecdh.getPublicKey().toString('base64url');
  } catch {
    return null;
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
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (req.method === 'GET') {
    // فحص سريع بعد النشر: المفتاح موجود؟ بيتقرأ؟ وبيطابق المفتاح العام؟
    // مش بيطبع أي مفتاح كامل، بس آخره.
    const derived = privateKey ? derivePublicKey(privateKey) : null;
    const info = {
      ok: true,
      vapid_private_key: Boolean(privateKey),
      vapid_public_key_tail: VAPID_PUBLIC_KEY.slice(-8),
      key_parses: Boolean(derived),
      key_pairs_with_public_key: derived === VAPID_PUBLIC_KEY,
      derived_public_key_tail: derived ? derived.slice(-8) : null,
      private_key_length: privateKey ? privateKey.length : 0,
      private_key_has_whitespace: privateKey ? privateKey !== privateKey.trim() : false,
    };

    if (req.query && req.query.diagnose === '1') {
      try {
        webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, privateKey || '');
        info.webpush_accepts_key = true;
      } catch (err) {
        info.webpush_accepts_key = false;
        info.webpush_key_error = String(err.message).slice(0, 200);
      }
      try {
        await rpc('push_claim', { p_id: '00000000-0000-0000-0000-000000000000', p_secret: 'diagnose' });
        info.rpc_ok = true;
      } catch (err) {
        info.rpc_ok = false;
        info.rpc_error = String(err.message).slice(0, 200);
      }
    }

    return res.status(200).json(info);
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  if (!privateKey) {
    return res.status(500).json({ ok: false, error: 'VAPID_PRIVATE_KEY_missing' });
  }

  // بنتحقق من المفتاح قبل ما نمسك صف من الطابور، عشان مفتاح بايظ
  // ما يسيبهوش معلّق وميت (claimed) من غير نتيجة.
  try {
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, privateKey);
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: 'VAPID_KEY_INVALID',
      detail: String(err.message).slice(0, 200),
      hint: 'GET ?diagnose=1 on this URL shows what the key parses to.',
    });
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
    title: claim.title || 'DTU',
    body: claim.body || '',
    url: claim.url || '/',
    type: claim.type || 'announcement',
    tag: `dtu-${outboxId}`,
  });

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
      // 400/403/404/410 = الاشتراك ميت خلاص (شوف api/_push-classify.js)
      if (isDeadStatus(statusCode)) {
        dead.push(target.endpoint);
      } else {
        failed.push({ statusCode: statusCode || 0, endpoint: String(target.endpoint).slice(0, 60) });
      }
    });
  }

  /* الأجهزة اللي بترفض المفتاح بتتشال من الجدول، فعدد الاشتراكات اللي
     الأدمن بيشوفه بيبقى عدد حقيقي. لو ولا إشعار وصل، بنسيب كل حاجة زي ما هي
     لأن الغالب المشكلة عندنا مش عند الأجهزة. */
  const prune = endpointsToPrune(dead, sent);

  const summary = {
    sent,
    failed: failed.length,
    pruned: prune.length,
    total: targets.length,
    codes: countByStatus(failed),
  };

  try {
    await rpc('push_finish', {
      p_id: outboxId,
      p_secret: secret,
      p_result: summary,
    });
    if (prune.length) {
      await rpc('push_prune', { p_id: outboxId, p_secret: secret, p_endpoints: prune });
    }
  } catch (err) {
    // الإرسال تم؛ تسجيل النتيجة فشل مش سبب نرجع 500
    console.error('send-push bookkeeping failed', err.message);
  }

  return res.status(200).json({ ok: true, ...summary });
}
