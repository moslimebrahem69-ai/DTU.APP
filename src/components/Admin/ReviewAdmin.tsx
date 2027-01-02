import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, X, AlertCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { logAdminAction } from '../../lib/auditLog';

/* ── المراجعة والاعتماد ─────────────────────────────────────────────────────
   الأرشيف نفسه هو الطابور: كل ماتريال وكل اختبار ليه حالة، ومن هنا بتعتمد
   أو ترفض. الحالة بتتكتب في materials.status (من docs/sql/admin-foundations.sql)،
   وكل اعتماد أو رفض بيتكتب في سجل التغييرات. لو العمود لسه مش موجود، الشاشة
   بتقول الخطوة الناقصة بدل ما تفشل بصمت. */

const nf = new Intl.NumberFormat('ar-EG');

type Status = 'published' | 'pending' | 'rejected';

type Row = {
  id: string;
  kind: 'material' | 'exam';
  title: string;
  course: string | null;
  status: Status;
  created_at: string;
};

const STATUS_LABEL: Record<Status, string> = {
  published: 'منشور',
  pending: 'مستني مراجعة',
  rejected: 'مرفوض',
};

const STATUS_STYLE: Record<Status, string> = {
  published: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  pending: 'bg-amber-500/12 text-amber-700 dark:text-amber-300',
  rejected: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
};

export function ReviewAdmin() {
  const [rows, setRows] = useState<Row[]>([]);
  const [ready, setReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [materials, exams] = await Promise.all([
      supabase.from('materials').select('id, title, course_name, status, created_at').order('created_at', { ascending: false }),
      supabase.from('exams').select('id, title, course_name, created_at').order('created_at', { ascending: false }),
    ]);
    const missingStatus = !!materials.error;
    /* لو عمود الحالة لسه مش متعمل، النداء الأول بيفشل كله. بنعيده من غير
       العمود عشان الماتريال تفضل ظاهرة في الطابور، مش تختفي من الشاشة. */
    let materialList = materials.data;
    if (missingStatus) {
      const fallback = await supabase
        .from('materials')
        .select('id, title, course_name, created_at')
        .order('created_at', { ascending: false });
      materialList = fallback.data;
    }
    const materialRows: Row[] = (materialList ?? []).map((item) => ({
      id: String(item.id),
      kind: 'material' as const,
      title: String(item.title ?? ''),
      course: (item.course_name as string) ?? null,
      status: ((item.status as Status) ?? 'published') as Status,
      created_at: String(item.created_at ?? ''),
    }));
    const examRows: Row[] = (exams.data ?? []).map((item) => ({
      id: String(item.id),
      kind: 'exam' as const,
      title: String(item.title ?? ''),
      course: (item.course_name as string) ?? null,
      status: 'published' as Status,
      created_at: String(item.created_at ?? ''),
    }));
    setRows([...materialRows, ...examRows]);
    setReady(!missingStatus);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = async (row: Row, status: Status) => {
    if (row.kind !== 'material') return;
    setBusy(row.id);
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase
      .from('materials')
      .update({ status, reviewed_by: userData.user?.email ?? null, reviewed_at: new Date().toISOString() })
      .eq('id', row.id);
    setBusy(null);
    if (!error) {
      await logAdminAction(status === 'published' ? 'material_approve' : 'material_reject', row.title, { course: row.course });
      setRows((current) => current.map((item) => (item.id === row.id ? { ...item, status } : item)));
    }
  };

  const counts = useMemo(
    () => ({
      pending: rows.filter((row) => row.status === 'pending').length,
      published: rows.filter((row) => row.status === 'published').length,
      rejected: rows.filter((row) => row.status === 'rejected').length,
    }),
    [rows]
  );

  return (
    <section className="rounded-2xl border border-border/60 bg-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-black text-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          المراجعة والاعتماد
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
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-[12px] text-amber-700 dark:text-amber-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            عمود الحالة لسه مش متعمل على جدول الماتريال. شغّل <span className="font-mono text-[11px]">docs/sql/admin-foundations.sql</span> مرة
            واحدة، وبعدها الاعتماد والرفض بيشتغلوا من هنا.
          </span>
        </div>
      )}

      <div className="mb-3 grid grid-cols-3 gap-2">
        {([
          ['مستني مراجعة', counts.pending],
          ['منشور', counts.published],
          ['مرفوض', counts.rejected],
        ] as const).map(([label, value]) => (
          <div key={label} className="rounded-lg bg-accent/40 px-2 py-1.5">
            <div className="text-[10px] text-muted-foreground">{label}</div>
            <div className="text-[13px] font-bold tabular-nums text-foreground">{nf.format(value)}</div>
          </div>
        ))}
      </div>

      <div className="max-h-[26rem] overflow-y-auto rounded-xl border border-border/60">
        <table className="w-full text-[11.5px]">
          <thead className="sticky top-0 bg-card text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-start font-normal">العنوان</th>
              <th className="px-2 py-2 text-start font-normal">المادة</th>
              <th className="px-2 py-2 text-center font-normal">الحالة</th>
              <th className="px-2 py-2 text-center font-normal">قرار</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.kind}-${row.id}`} className="border-t border-border/40">
                <td className="px-3 py-1.5 text-foreground">
                  {row.title}
                  <span className="ms-1 text-[10px] text-muted-foreground">
                    · {row.kind === 'material' ? 'ماتريال' : 'اختبار'}
                  </span>
                </td>
                <td className="px-2 py-1.5 text-muted-foreground">{row.course ?? '—'}</td>
                <td className="px-2 py-1.5 text-center">
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[row.status]}`}>
                    {STATUS_LABEL[row.status]}
                  </span>
                </td>
                <td className="px-2 py-1.5">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      disabled={row.kind !== 'material' || !ready || busy === row.id || row.status === 'published'}
                      onClick={() => void setStatus(row, 'published')}
                      className="grid h-6 w-6 place-items-center rounded-md border border-emerald-500/40 text-emerald-600 disabled:opacity-30"
                      title="اعتماد"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={row.kind !== 'material' || !ready || busy === row.id || row.status === 'rejected'}
                      onClick={() => void setStatus(row, 'rejected')}
                      className="grid h-6 w-6 place-items-center rounded-md border border-rose-500/40 text-rose-600 disabled:opacity-30"
                      title="رفض"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                  مفيش ماتريال ولا اختبارات مرفوعة لسه.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-2 text-[10px] text-muted-foreground">
        كل اعتماد أو رفض بيتكتب في «سجل التغييرات» بتوقيته وباسم اللي عمله.
      </div>
    </section>
  );
}
