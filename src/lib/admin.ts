/**
 * قايدة الأدمن على العميل. دي مش الحماية — الحماية الحقيقية في RLS على
 * Supabase (شوف supabase/admin-gate.sql). دي بس بتخلي اللي مش أدمن
 * ميشوفش شاشة الإدارة أصلاً بدل ما يفتحها وكل طلب يرجّع مرفوض.
 */
export const ADMIN_EMAILS = ["mos55@dtu.app"];

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}
