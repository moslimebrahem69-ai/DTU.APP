import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, Smartphone } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { collegeData } from '../../data/collegeData';

/* ── كام طالب مثبّت التطبيق ───────────────────────────────────────────────
   رقم واحد بيجاوب على السؤال ده، ومصدره جدول app_installs: صف واحد لكل جهاز
   (المفتاح هو معرّف الطالب المجهول)، فمفيش عدّ مزدوج.

   الرقم بيبدأ من يوم ما الميزة تنشر: أي حد كان مثبّت قبل كده مش محسوب،
   والمتصفحات اللي بتثبت من متجر أو بتمنع حدث التثبيت مش محسوبة.
   عشان كده جنبه «نشطين» من سجل الزيارات نفسه، وده مش مبني على التثبيت. */

/* الأرقام هنا لاتينية عن قصد: الرقم العربي-الهندي في الخط ده بيتقري غلط على
   الشاشة (1 بتطلع شرطة، و6 و7 بيتلخبطوا)، والرقم الكبير لازم يتقري في لمحة.
   وباقي لوحة الإدارة بتعرض أرقامها لاتيني برضه، فده متسق معاها. */
const nf = new Intl.NumberFormat('en-US');

type InstallStats = {
  total: number;
  new_7d: number;
  new_30d: number;
  today: number;
  from_event: number;
  no_profile: number;
  since: string | null;
  by_year: { year_id: string; installs: number }[];
  by_dept: { year_id: string; dept_id: string; installs: number }[];
  active?: { today?: number; week?: number; daily?: { day: string; visitors: number }[] };
};

function yearName(id: string): string {
  if (id === 'unknown') return 'من غير بيانات';
  return collegeData.find((year) => year.id === id)?.name ?? id;
}

function deptName(yearId: string, deptId: string): string {
  const year = collegeData.find((item) => item.id === yearId);
  const dept = year?.departments.find((item) => item.id === deptId);
  return dept?.name ?? deptId;
}

function Bar({ label, value, max, sub }: { label: string; value: number; max: number; sub?: string }) {
  const width = max > 0 ? Math.max(3, Math.round((value / max) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className="min-w-0 truncate text-micro text-ink">{label}</span>
        <span className="shrink-0 text-micro font-semibold tabular-nums text-ink">
          {nf.format(value)}
          {sub ? <span className="ms-1 font-normal text-muted-ink">{sub}</span> : null}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full bg-brand" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export function InstallStatsCard() {
  const [stats, setStats] = useState<InstallStats | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'needsSql' | 'error'>('loading');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const { data, error } = await supabase.rpc('install_stats');
      if (error) {
        const message = error.message || '';
        setStatus(/does not exist|schema cache|find the function|relation|function/i.test(message) ? 'needsSql' : 'error');
        setStats(null);
        return;
      }
      const row = (Array.isArray(data) ? data[0] : data) as InstallStats | null;
      if (!row) {
        setStatus('error');
        return;
      }
      setStats(row);
      setStatus('ok');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const maxYear = Math.max(1, ...(stats?.by_year ?? []).map((row) => Number(row.installs ?? 0)));

  return (
    <section className="rounded-2xl border border-hair bg-card p-3.5">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-label font-semibold text-ink">
            <span className="h-3 w-1 rounded-full bg-brand" />
            مثبّتين التطبيق
          </h3>
          <p className="mt-0.5 ps-2.5 text-micro text-muted-ink">جهاز واحد = طالب واحد</p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-hair bg-card px-3 text-micro font-semibold text-muted-ink transition-colors hover:text-ink"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${status === 'loading' ? 'animate-spin' : ''}`} />
          تحديث
        </button>
      </div>

      {status === 'needsSql' ? (
        <div className="rounded-xl border border-dashed border-hair px-2.5 py-2">
          <p className="text-micro leading-relaxed text-muted-ink">
            عدّاد التثبيت لسه ما اشتغلش. شغّل <code className="text-ink">docs/sql/app-installs.sql</code> في Supabase
            مرة واحدة، وبعدها الرقم هيظهر هنا لوحده.
          </p>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-micro font-semibold text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          مش قادرين نقرا عدّاد التثبيت دلوقتي.
        </div>
      ) : null}

      {status === 'loading' && !stats ? (
        <div className="h-16 animate-pulse rounded-xl bg-track/60" />
      ) : null}

      {stats ? (
        <div className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[2rem] font-extrabold leading-none tabular-nums tracking-tight text-ink">
                  {nf.format(Number(stats.total ?? 0))}
                </span>
                <span className="text-micro text-muted-ink">طالب</span>
              </div>
              <p className="mt-1 text-micro text-muted-ink">
                {stats.since
                  ? `من ${new Date(stats.since).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' })}`
                  : 'لسه مفيش تثبيت متسجل'}
              </p>
            </div>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
              <Smartphone className="h-4 w-4" />
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-hair/70 px-2.5 py-1.5">
              <div className="text-micro text-muted-ink">النهارده</div>
              <div className="text-body-sm font-bold tabular-nums text-ink">{nf.format(Number(stats.today ?? 0))}</div>
            </div>
            <div className="rounded-xl border border-hair/70 px-2.5 py-1.5">
              <div className="text-micro text-muted-ink">7 أيام</div>
              <div className="text-body-sm font-bold tabular-nums text-ink">{nf.format(Number(stats.new_7d ?? 0))}</div>
            </div>
            <div className="rounded-xl border border-hair/70 px-2.5 py-1.5">
              <div className="text-micro text-muted-ink">30 يوم</div>
              <div className="text-body-sm font-bold tabular-nums text-ink">{nf.format(Number(stats.new_30d ?? 0))}</div>
            </div>
          </div>

          {(stats.by_year ?? []).length > 0 ? (
            <div className="space-y-1.5 border-t border-hair/60 pt-2">
              <p className="text-micro font-semibold text-muted-ink">بالفرقة</p>
              {stats.by_year.map((row) => (
                <Bar key={row.year_id} label={yearName(row.year_id)} value={Number(row.installs ?? 0)} max={maxYear} />
              ))}
            </div>
          ) : null}

          {(stats.by_dept ?? []).filter((row) => row.dept_id !== 'unknown').length > 0 ? (
            <div className="space-y-1.5 border-t border-hair/60 pt-2">
              <p className="text-micro font-semibold text-muted-ink">بالقسم</p>
              {(stats.by_dept ?? [])
                .filter((row) => row.dept_id !== 'unknown')
                .slice(0, 6)
                .map((row) => (
                  <Bar
                    key={`${row.year_id}-${row.dept_id}`}
                    label={deptName(row.year_id, row.dept_id)}
                    value={Number(row.installs ?? 0)}
                    max={maxYear}
                    sub={`· ${yearName(row.year_id)}`}
                  />
                ))}
            </div>
          ) : null}

          {stats.active ? (
            <div className="flex items-baseline justify-between gap-2 border-t border-hair/60 pt-2">
              <span className="text-micro text-ink">نشطين فعلاً</span>
              <span className="flex items-baseline gap-1.5 text-micro text-ink">
                <span className="font-bold tabular-nums">{nf.format(Number(stats.active.today ?? 0))}</span>
                <span className="font-normal text-muted-ink">النهارده</span>
                <span className="text-hair">|</span>
                <span className="font-bold tabular-nums">{nf.format(Number(stats.active.week ?? 0))}</span>
                <span className="font-normal text-muted-ink">خلال الأسبوع</span>
              </span>
            </div>
          ) : null}

          <p className="border-t border-hair/60 pt-2 text-micro leading-relaxed text-muted-ink">
            الرقم ده حد أدنى: بيبدأ من يوم ما الميزة تنشر، فاللي ثبّتوا قبل كده مش محسوبين، والمتصفحات اللي بتثبت من
            متجر أو بتمنع حدث التثبيت مش بتتبلّغ. «نشطين» من سجل الزيارات مش من التثبيت، فبيغطي الناقص.
            {Number(stats.no_profile ?? 0) > 0
              ? ` منهم ${nf.format(Number(stats.no_profile ?? 0))} لسه ما سجّلوش فرقتهم.`
              : ''}
          </p>
        </div>
      ) : null}
    </section>
  );
}
