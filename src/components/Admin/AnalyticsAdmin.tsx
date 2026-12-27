import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, AlertCircle, BarChart3 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

/* ── التحليلات ───────────────────────────────────────────────────────────
   كل الأرقام اللي التطبيق بيسجلها في مكان واحد: الزيارات، الصفحات، أسئلة
   حنكش، الفجوات، تطبيق ولا متصفح، بوابة التسجيل، الرجوع، والأخطاء.
   مصمّمة للموبايل الأول: قوايم قصيرة وأرقام هادية، مش لوحة مليانة مربعات. */

const nf = new Intl.NumberFormat('ar-EG');

type Daily = { day: string; views: number; visitors: number };
type PageRow = { path: string; views: number; visitors: number };
type InstallRow = { standalone: boolean; visitors: number };
type GateRow = { kind: string; events: number; visitors: number };
type ErrorRow = { ts: string; path: string; meta: { message?: string; ua?: string } | null };
type Report = {
  days: number;
  totals: { views: number; visitors: number; joined: number };
  daily: Daily[];
  pages: PageRow[];
  install: InstallRow[];
  gate: GateRow[];
  errors: ErrorRow[];
};
type RetentionRow = { first_day: string; visitors: number; next_day: number; within_week: number };
type Returning = { visitors: number; came_back: number; two_days_or_more: number };
type QRow = {
  question: string;
  main_class: string | null;
  sub_class: string | null;
  repeat_count: number;
  state: string;
};
type TopicRow = { main_class: string; questions: number; asked: number; gaps: number };

const PATH_LABELS: Record<string, string> = {
  '/': 'الرئيسية',
  '/college': 'الماتريال',
  '/exams': 'الاختبارات',
  '/schedule': 'الجدول',
  '/trainings': 'التدريبات',
  '/freelance': 'الشغل الحر',
  '/projects': 'مشروعاتي',
  '/prompts': 'البرومبتات',
  '/directory': 'الدليل',
  '/platforms': 'المنصات',
  '/updates': 'التحديثات',
  '/about': 'عن المنصة',
  '/settings': 'الإعدادات',
  '/ai-tools': 'أدوات AI',
  '/ai-tutor': 'حنكش',
  '/study-plan': 'خطة المذاكرة',
  '/timer': 'المؤقت',
  '/youtube': 'يوتيوب',
  '/course': 'الكورسات',
};

function pathLabel(path: string): string {
  const clean = path.split('?')[0];
  if (PATH_LABELS[clean]) return PATH_LABELS[clean];
  const head = '/' + (clean.split('/')[1] ?? '');
  return PATH_LABELS[head] ?? clean;
}

function dayLabel(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' });
}

function when(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

const CLASS_LABELS: Record<string, string> = {
  money: 'المصاريف والمنح',
  admissions: 'القبول والتنسيق',
  graduation: 'التخرج والشهادة',
  work: 'الشغل والتدريب',
  'study-help': 'مساعدة في المواد',
  study: 'المذاكرة والامتحانات',
  daily: 'الحياة اليومية في الجامعة',
  app: 'المنصة نفسها',
  'university-info': 'الجامعات والبرامج',
  general: 'أسئلة عامة',
};

function classLabel(key: string): string {
  return CLASS_LABELS[key] ?? key;
}

const STATE_LABELS: Record<string, string> = {
  no_retrieval: 'مفيش مصدر',
  refusal: 'رفض يجاوب',
  covered: 'اتجاوب',
};

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-hair bg-card p-3.5">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="text-label font-semibold text-ink">{title}</h3>
        {hint ? <span className="text-micro text-muted-ink">{hint}</span> : null}
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-2 text-micro text-muted-ink">{children}</p>;
}

function Row({
  label,
  value,
  sub,
  wrap = false,
}: {
  label: string;
  value: string;
  sub?: string;
  wrap?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-hair/60 py-1.5 first:border-t-0 first:pt-0">
      <span className={`min-w-0 text-body-sm text-ink ${wrap ? 'line-clamp-2' : 'truncate'}`}>{label}</span>
      <span className="shrink-0 text-body-sm font-semibold text-ink">
        {value}
        {sub ? <span className="ms-1.5 text-micro font-normal text-muted-ink">{sub}</span> : null}
      </span>
    </div>
  );
}


export function AnalyticsAdmin() {
  const [range, setRange] = useState<7 | 30>(7);
  const [report, setReport] = useState<Report | null>(null);
  const [retention, setRetention] = useState<RetentionRow[]>([]);
  const [returning, setReturning] = useState<Returning | null>(null);
  const [questions, setQuestions] = useState<QRow[]>([]);
  const [gaps, setGaps] = useState<QRow[]>([]);
  const [topics, setTopics] = useState<TopicRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsSql, setNeedsSql] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setNeedsSql(false);

    const reportRes = await supabase.rpc('app_report', { p_days: range });
    if (reportRes.error) {
      const message = reportRes.error.message || '';
      if (/does not exist|schema cache|find the function|relation/i.test(message)) {
        setNeedsSql(true);
      } else {
        setError('مش قادرين نقرا الأرقام دلوقتي.');
      }
      setReport(null);
      setLoading(false);
      return;
    }
    setReport((reportRes.data as Report) ?? null);

    const [retentionRes, returningRes, questionsRes, gapsRes, topicsRes] = await Promise.all([
      supabase.from('app_retention').select('first_day,visitors,next_day,within_week').limit(7),
      supabase.from('app_returning').select('visitors,came_back,two_days_or_more').maybeSingle(),
      supabase.from('hanaksh_questions_top').select('question,main_class,sub_class,repeat_count,state').limit(10),
      supabase.from('hanaksh_gap_only').select('question,main_class,sub_class,repeat_count,state').limit(10),
      supabase.from('hanaksh_gap_topics').select('main_class,questions,asked,gaps').limit(8),
    ]);

    setRetention((retentionRes.data ?? []) as RetentionRow[]);
    setReturning((returningRes.data ?? null) as Returning | null);
    setQuestions((questionsRes.data ?? []) as QRow[]);
    setGaps((gapsRes.data ?? []) as QRow[]);
    setTopics((topicsRes.data ?? []) as TopicRow[]);
    setLoading(false);
  }, [range]);

  useEffect(() => {
    void load();
  }, [load]);

  const daily = useMemo(() => {
    if (!report) return [];
    return [...report.daily].reverse().slice(0, range === 7 ? 7 : 10);
  }, [report, range]);

  const installSplit = useMemo(() => {
    const app = report?.install.find((row) => row.standalone)?.visitors ?? 0;
    const browser = report?.install.find((row) => !row.standalone)?.visitors ?? 0;
    return { app, browser };
  }, [report]);

  const gate = useMemo(() => {
    const shown = report?.gate.find((row) => row.kind === 'gate_view')?.visitors ?? 0;
    const submitted = report?.gate.find((row) => row.kind === 'gate_submit')?.visitors ?? 0;
    const rate = shown > 0 ? Math.round((submitted / shown) * 100) : 0;
    return { shown, submitted, rate };
  }, [report]);

  const retentionTotals = useMemo(() => {
    const visitors = retention.reduce((sum, row) => sum + Number(row.visitors ?? 0), 0);
    const nextDay = retention.reduce((sum, row) => sum + Number(row.next_day ?? 0), 0);
    const week = retention.reduce((sum, row) => sum + Number(row.within_week ?? 0), 0);
    return { visitors, nextDay, week };
  }, [retention]);

  const periodLabel = range === 7 ? 'آخر ٧ أيام' : 'آخر ٣٠ يوم';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {([7, 30] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRange(value)}
              className={`h-8 rounded-full px-3 text-micro font-semibold transition-colors ${
                range === value
                  ? 'bg-brand text-brand-ink'
                  : 'border border-hair bg-card text-muted-ink hover:text-ink'
              }`}
            >
              {value === 7 ? '٧ أيام' : '٣٠ يوم'}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-hair bg-card px-3 text-micro font-semibold text-muted-ink hover:text-ink"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          تحديث
        </button>
      </div>

      {needsSql ? (
        <Card title="محتاج تشغيل ملف SQL الأول">
          <p className="text-body-sm leading-relaxed text-muted-ink">
            جداول التحليلات لسه ما اتعملتش. شغّل <code className="text-ink">docs/sql/analytics.sql</code> في
            Supabase مرة واحدة، وبعدها الأرقام هتظهر هنا لوحدها.
          </p>
        </Card>
      ) : null}

      {error ? (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-micro font-semibold text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      {report ? (
        <p className="px-1 text-body-sm text-ink-2">
          {periodLabel}: <span className="font-semibold text-ink">{nf.format(report.totals.visitors)}</span> زائر ·{' '}
          <span className="font-semibold text-ink">{nf.format(report.totals.views)}</span> زيارة
        </p>
      ) : null}

      <Card title="الزيارات يوم بيوم" hint={range === 30 ? 'آخر ١٠ أيام' : undefined}>
        {daily.length === 0 ? (
          <Empty>مفيش زيارات متسجلة في الفترة دي.</Empty>
        ) : (
          daily.map((row) => (
            <Row
              key={row.day}
              label={dayLabel(row.day)}
              value={nf.format(row.views)}
              sub={`زيارة · ${nf.format(row.visitors)} زائر`}
            />
          ))
        )}
      </Card>

      <Card title="أكثر الصفحات">
        {!report || report.pages.length === 0 ? (
          <Empty>لسه مفيش صفحات متسجلة.</Empty>
        ) : (
          report.pages.map((row) => (
            <Row
              key={row.path}
              label={pathLabel(row.path)}
              value={nf.format(row.views)}
              sub={`زيارة · ${nf.format(row.visitors)} زائر`}
            />
          ))
        )}
      </Card>

      <Card title="أسئلة حنكش" hint="الأكثر تكرارًا">
        {questions.length === 0 ? (
          <Empty>لسه مفيش أسئلة متسجلة.</Empty>
        ) : (
          questions.map((row) => (
            <Row
              key={row.question}
              label={row.question}
              value={nf.format(row.repeat_count)}
              sub={STATE_LABELS[row.state] ?? row.state}
              wrap
            />
          ))
        )}
      </Card>

      <Card title="فجوات المعرفة" hint="أسئلة اتسألت وما اتغطتش">
        {gaps.length === 0 ? (
          <Empty>مفيش فجوات متسجلة.</Empty>
        ) : (
          gaps.map((row) => (
            <Row
              key={row.question}
              label={row.question}
              value={nf.format(row.repeat_count)}
              sub={STATE_LABELS[row.state] ?? row.state}
              wrap
            />
          ))
        )}
      </Card>

      <Card title="أقل المواضيع تغطية">
        {topics.length === 0 ? (
          <Empty>لسه مفيش تصنيف للأسئلة.</Empty>
        ) : (
          topics.map((row) => (
            <Row
              key={row.main_class}
              label={classLabel(row.main_class)}
              value={nf.format(row.gaps)}
              sub={`فجوة من ${nf.format(row.asked)} سؤال`}
            />
          ))
        )}
      </Card>

      <Card title="تطبيق ولا متصفح">
        {!report || report.install.length === 0 ? (
          <Empty>لسه مفيش بيانات.</Empty>
        ) : (
          <>
            <Row label="التطبيق المتثبت" value={nf.format(installSplit.app)} sub="زائر" />
            <Row label="المتصفح" value={nf.format(installSplit.browser)} sub="زائر" />
          </>
        )}
      </Card>

      <Card title="بوابة التسجيل" hint="ظهرت مقابل اتسلّمت">
        {!report || report.gate.length === 0 ? (
          <Empty>لسه مفيش بيانات.</Empty>
        ) : (
          <>
            <Row label="شافت البوابة" value={nf.format(gate.shown)} sub="زائر" />
            <Row label="كمّلت التسجيل" value={nf.format(gate.submitted)} sub="زائر" />
            <Row label="نسبة الإكمال" value={`${nf.format(gate.rate)}٪`} />
          </>
        )}
      </Card>

      <Card title="الرجوع تاني">
        {!returning || Number(returning.visitors ?? 0) === 0 ? (
          <Empty>لسه مفيش زوار كفاية.</Empty>
        ) : (
          <>
            <Row label="رجعوا في يوم تاني" value={nf.format(Number(returning.came_back ?? 0))} sub={`من ${nf.format(Number(returning.visitors ?? 0))}`} />
            <Row
              label="اليوم اللي بعده"
              value={nf.format(retentionTotals.nextDay)}
              sub={`من ${nf.format(retentionTotals.visitors)}`}
            />
            <Row
              label="خلال الأسبوع"
              value={nf.format(retentionTotals.week)}
              sub={`من ${nf.format(retentionTotals.visitors)}`}
            />
          </>
        )}
      </Card>

      <Card title="أخطاء حديثة">
        {!report || report.errors.length === 0 ? (
          <Empty>مفيش أخطاء مسجلة. تمام.</Empty>
        ) : (
          report.errors.map((row, index) => (
            <div key={`${row.ts}-${index}`} className="border-t border-hair/60 py-1.5 first:border-t-0 first:pt-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-micro text-muted-ink">{pathLabel(row.path)}</span>
                <span className="text-micro text-muted-ink">{when(row.ts)}</span>
              </div>
              <p className="mt-0.5 line-clamp-2 text-micro text-ink" dir="ltr">
                {row.meta?.message ?? 'خطأ بدون رسالة'}
              </p>
            </div>
          ))
        )}
      </Card>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-3 text-micro text-muted-ink">
          <BarChart3 className="h-4 w-4 animate-pulse" />
          بنجمع الأرقام…
        </div>
      ) : null}
    </div>
  );
}
