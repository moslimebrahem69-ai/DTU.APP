import { useCallback, useEffect, useState } from 'react';
import { Star, Check, MessageSquare, RefreshCw, AlertCircle, Phone, FileText } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Row = {
  id: string;
  rating: number;
  message: string;
  name: string | null;
  contact: string | null;
  page: string | null;
  resolved: boolean;
  created_at: string;
};

const nf = new Intl.NumberFormat('ar-EG');

function when(iso: string) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
  return `${day} · ${time}`;
}

/* الفيدباك في لوحة الأدمن: قايمة بالأحدث الأول، ومتوسط واحد هادي فوق،
   وعلامة «اتظبط» على كل رسالة. مصمّم للموبايل الأول. */
export function FeedbackAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError('');
    /* RLS بيرجّع صفر صفوف للجلسة المجهولة من غير خطأ، فالقراءة كانت بتقول
       «مفيش فيدباك» وهو فيه. بنقول الحقيقة بدل ما نسكت. */
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session || auth.session.user?.is_anonymous) {
      setError('الجلسة دي مش جلسة أدمن. سجّل دخول الأدمن عشان تقرا الفيدباك.');
      setRows([]);
      return;
    }
    const { data, error: err } = await supabase
      .from('app_feedback')
      .select('id,rating,message,name,contact,page,resolved,created_at')
      .order('created_at', { ascending: false })
      .limit(200);
    if (err) {
      setError('مش قادرين نقرا الفيدباك دلوقتي.');
      setRows([]);
      return;
    }
    setRows((data ?? []) as Row[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggle(row: Row) {
    setBusy(row.id);
    const { error: err } = await supabase
      .from('app_feedback')
      .update({ resolved: !row.resolved })
      .eq('id', row.id);
    setBusy(null);
    if (err) {
      setError('التعديل ما تمش. جرّب تاني.');
      return;
    }
    setRows((list) => (list ?? []).map((r) => (r.id === row.id ? { ...r, resolved: !r.resolved } : r)));
    /* اللوحة بتحدّث عدّاد التبويب من غير ما تعمل ريفريش للصفحة. */
    window.dispatchEvent(new Event('dtu-feedback-changed'));
  }

  const count = rows?.length ?? 0;
  const average = count ? rows!.reduce((sum, r) => sum + r.rating, 0) / count : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-ink">الفيدباك</h2>
          {count > 0 ? (
            <p className="mt-0.5 text-xs text-sub">
              متوسط التقييم {nf.format(Number(average.toFixed(1)))} من ٥ · {nf.format(count)} رسالة
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-sub">لسه مفيش رسائل.</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-hair px-3 text-xs font-semibold text-sub hover:text-ink cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          تحديث
        </button>
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
          <AlertCircle className="h-4 w-4" />
          {error}
        </p>
      )}

      {rows === null && <p className="text-xs text-muted-ink">بيتحمّل…</p>}

      {rows !== null && count === 0 && !error && (
        <div className="rounded-2xl border border-hair bg-card px-4 py-10 text-center">
          <MessageSquare className="mx-auto h-6 w-6 text-muted-ink" />
          <p className="mt-2 text-sm font-semibold text-ink">مفيش فيدباك لسه</p>
          <p className="mt-1 text-xs text-muted-ink">أول ما حد يبعت من صفحة «عن المنصة» هيظهر هنا.</p>
        </div>
      )}

      <div className="space-y-2">
        {(rows ?? []).map((row) => (
          <article key={row.id} className="rounded-2xl border border-hair bg-card p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((v) => (
                  <Star
                    key={v}
                    className={`h-4 w-4 ${v <= row.rating ? 'fill-brand text-brand' : 'text-hair'}`}
                    strokeWidth={v <= row.rating ? 1.5 : 1.75}
                  />
                ))}
                <span className="ms-1.5 text-xs font-semibold text-sub">{nf.format(row.rating)} من ٥</span>
              </div>
              <span className="shrink-0 text-[11px] text-muted-ink">{when(row.created_at)}</span>
            </div>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink" dir="auto">
              {row.message}
            </p>

            <div className="mt-2 space-y-1 text-[11px] text-muted-ink">
              {row.name && (
                <div className="font-semibold text-sub" dir="auto">
                  من {row.name}
                </div>
              )}
              {row.contact && (
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3 w-3 shrink-0" />
                  <span dir="ltr" className="tnum">
                    {row.contact}
                  </span>
                </div>
              )}
              {row.page && (
                <div className="flex items-center gap-1.5">
                  <FileText className="h-3 w-3 shrink-0" />
                  <span>الصفحة</span>
                  <span dir="ltr" className="tnum">
                    {row.page}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-2.5 flex justify-end">
              <button
                type="button"
                onClick={() => void toggle(row)}
                disabled={busy === row.id}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold cursor-pointer ${
                  row.resolved
                    ? 'border-brand-hair bg-brand-tint text-brand'
                    : 'border-hair text-sub hover:text-ink'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {row.resolved ? 'اتظبط' : 'علّمه كمتظبط'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
