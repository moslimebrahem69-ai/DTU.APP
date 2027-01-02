import { supabase } from './supabase';

/* ── سجل التغييرات ──────────────────────────────────────────────────────────
   كل فعل إداري بيتكتب في admin_audit: مين، إمتى، على إيه، وإيه اللي اتغير.
   لو الجدول لسه مش موجود (الملف docs/sql/admin-audit.sql ماشغّلش)، الكتابة
   بتفشل بهدوء ومش بتكسر الشاشة: الفعل الإداري بيكمل، والسجل بيبدأ يمتلي أول
   ما الجدول يتعمل. */

export type AuditEntry = {
  id: number;
  actor_email: string | null;
  action: string;
  target: string | null;
  meta: Record<string, unknown> | null;
  created_at: string;
};

export async function logAdminAction(action: string, target?: string, meta?: Record<string, unknown>): Promise<void> {
  try {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    await supabase.from('admin_audit').insert({
      actor_email: user?.email ?? null,
      actor_id: user?.id ?? null,
      action,
      target: target ?? null,
      meta: meta ?? null,
    });
  } catch {
    /* الجدول مش موجود بعد، أو الشبكة وقعت: مش بنوقف الفعل الإداري عشان كده. */
  }
}

export async function loadAudit(limit = 100): Promise<{ rows: AuditEntry[]; ready: boolean }> {
  const { data, error } = await supabase
    .from('admin_audit')
    .select('id, actor_email, action, target, meta, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return { rows: [], ready: false };
  return { rows: (data ?? []) as AuditEntry[], ready: true };
}
