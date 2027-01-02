import type { SupabaseClient } from '@supabase/supabase-js';

/* ── عميل Supabase بيتحمّل بعد أول رسم ──────────────────────────────────────
   الـSDK هو أكبر حاجة في الحزمة الأولى (auth + storage + postgrest + realtime
   ≈ 90 كيلو مضغوط)، ومش محتاجينه عشان الشاشة تظهر: الجلسة والقياس والإشعارات
   كلهم شغل خلفي. أول نداء بينزّل الحزمة مرة واحدة، وبعدها نفس العميل بيرجع.
   الملف `./supabase` نفسه ما زال هو اللي بيعمل createClient. */

let clientPromise: Promise<SupabaseClient> | null = null;

export function getSupabase(): Promise<SupabaseClient> {
  if (!clientPromise) {
    clientPromise = import('./supabase').then((mod) => mod.supabase);
  }
  return clientPromise;
}
