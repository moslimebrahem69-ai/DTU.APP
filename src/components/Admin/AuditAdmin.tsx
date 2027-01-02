import { useEffect, useState } from 'react';
import { History, AlertCircle, RefreshCw } from 'lucide-react';
import { loadAudit, type AuditEntry } from '../../lib/auditLog';

/* ── سجل التغييرات ─────────────────────────────────────────────────────────
   بيعرض اللي اتكتب فعلًا في admin_audit. لو الجدول لسه مش موجود، الشاشة
   بتقول كده بالنص وبتقول الخطوة اللي ناقصة، مش بتفضل فاضية. */

const nf = new Intl.NumberFormat('ar-EG');

const ACTION_LABELS: Record<string, string> = {
  material_approve: 'اعتماد ماتريال',
  material_reject: 'رفض ماتريال',
  exam_publish: 'نشر اختبار',
  notify_send: 'إرسال إشعار',
  training_update: 'تعديل تدريب',
  academic_edit: 'تعديل الهيكل الأكاديمي',
};

export function AuditAdmin() {
  const [rows, setRows] = useState<AuditEntry[]>([]);
  const [ready, setReady] = useState(true);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const result = await loadAudit();
    setRows(result.rows);
    setReady(result.ready);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="rounded-2xl border border-border/60 bg-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-black text-foreground">
          <History className="h-4 w-4 text-primary" />
          سجل التغييرات
        </h2>
        <button
          type="button"
          onClick={() => void load()}
          className="flex items-center gap-1 rounded-full border border-border/60 px-2.5 py-1 text-[11px] font-bold text-muted-foreground"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          تحديث
        </button>
      </div>

      {!ready && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-[12px] text-amber-700 dark:text-amber-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            جدول السجل لسه مش متعمل في قاعدة البيانات. شغّل <span className="font-mono text-[11px]">docs/sql/admin-audit.sql</span> مرة واحدة،
            وبعدها كل فعل إداري هيتكتب هنا لوحده من غير أي خطوة زيادة.
          </span>
        </div>
      )}

      {ready && rows.length === 0 && (
        <div className="rounded-xl border border-border/60 bg-accent/20 px-3 py-6 text-center text-[12px] text-muted-foreground">
          الجدول جاهز ومفيش فيه أي فعل إداري لسه. أول اعتماد أو نشر أو إشعار هيتكتب هنا بتوقيته.
        </div>
      )}

      {ready && rows.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border/60">
          <table className="w-full text-[11.5px]">
            <thead className="bg-accent/40 text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-start font-normal">الفعل</th>
                <th className="px-2 py-2 text-start font-normal">على إيه</th>
                <th className="px-2 py-2 text-start font-normal">مين</th>
                <th className="px-2 py-2 text-start font-normal">إمتى</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-border/40">
                  <td className="px-3 py-1.5 font-bold text-foreground">{ACTION_LABELS[row.action] ?? row.action}</td>
                  <td className="px-2 py-1.5 text-muted-foreground">{row.target ?? '—'}</td>
                  <td className="px-2 py-1.5 text-muted-foreground">{row.actor_email ?? '—'}</td>
                  <td className="px-2 py-1.5 tabular-nums text-muted-foreground">
                    {new Date(row.created_at).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-border/40 px-3 py-1.5 text-[10px] text-muted-foreground">
            آخر {nf.format(rows.length)} فعل. السجل بيزيد بس، مفيش تعديل ولا حذف عليه.
          </div>
        </div>
      )}
    </section>
  );
}
