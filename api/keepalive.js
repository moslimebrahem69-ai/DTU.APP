// GET /api/keepalive — بيمنع مشروع Supabase (الخطة المجانية) إنه يتوقف بسبب قلة النشاط.
//
// Supabase بيوقف مشاريع الخطة المجانية لو النشاط قلّ لمدة ٧ أيام، ووقتها الداتابيز
// والـAPI والـstorage بيقفوا مع بعض والتطبيق كله بيقع. الـroute ده بيعمل قراءة
// صغيرة واحدة على جدول حقيقي كل يوم عن طريق Vercel Cron، فالطلب بيتحسب نشاط.
//
// قواعد الأمان هنا:
// - قراءة بس. مفيش أي كتابة في الداتابيز من الـroute ده.
// - مش بيرجّع أي بيانات: بيقرا أول صف ويرميه، والرد فيه حالة الطلب والوقت والجدول بس.
// - لو CRON_SECRET متظبط في متغيرات Vercel، فـ Vercel بيبعته تلقائياً في هيدر
//   Authorization مع كل تشغيل، والـroute بيرفض أي طلب من غيره. من غير المتغير
//   الـroute بيفضل شغال (عشان مايتعطلش الجدول لو حد نسي)، وعشان كده يستحسن
//   تظبطه: من غيره أي حد يعرف العنوان يقدر يضرب الداتابيز.
// - تشغيله كذا مرة في اليوم مش بيضر: قراءة واحدة على صف واحد.
export const config = { maxDuration: 10 };

const SUPABASE_URL = 'https://plludqwzpgzkrdbdpslb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DxlXuiO0PXSc32i5L5UMzA_SzeWmnGy';

// بنجرّب الجداول دي بالترتيب وأول واحد بيرد ٢٠٠ هو اللي بيتحسب.
// كلها جداول موجودة فعلاً ومقروءة بمفتاح التطبيق (اتأكدت منها بطلب حقيقي).
// مش بنستخدم hanaksh_gap_log هنا: بعد تشغيل docs/sql/gap-log-rls.sql الصلاحية
// بتتسحب من anon، فالطلب بيرجع ٤٠٣ — الوظيفة جوه الداتابيز (pg_cron) هي اللي
// بتقراه، لأنها بتشتغل بصلاحية المالك وبتتخطى RLS.
const CANDIDATES = ['trainings', 'announcements', 'projects', 'course_progress'];

async function probe(table) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=id&limit=1`, {
    method: 'GET',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Prefer: 'count=exact',
      Range: '0-0',
    },
    cache: 'no-store',
  });
  // بنقرا الرد عشان الاتصال يتقفل، وبنسيبه — مفيش أي صف بيرجع للعميل.
  await r.text();
  return { table, status: r.status, ok: r.ok };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ ok: false });
  }

  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false });
  }

  const started = Date.now();
  let last = { table: null, status: 0, ok: false };

  for (const table of CANDIDATES) {
    try {
      last = await probe(table);
    } catch {
      last = { table, status: 0, ok: false };
    }
    if (last.ok) break;
  }

  return res.status(last.ok ? 200 : 502).json({
    ok: last.ok,
    table: last.table,
    status: last.status,
    ms: Date.now() - started,
    at: new Date().toISOString(),
  });
}
