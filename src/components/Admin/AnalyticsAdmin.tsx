import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, AlertCircle, BarChart3, ChevronDown, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { supabase } from '../../lib/supabase';

/* ── التحليلات ───────────────────────────────────────────────────────────
   كل الأرقام اللي التطبيق بيسجلها في مكان واحد، ومحكومة بفترة واحدة:
   الزيارات، الصفحات، أسئلة حنكش، الفجوات، تطبيق ولا متصفح، بوابة التسجيل،
   الرجوع، والأخطاء. الفترة والتجميع بيتبعتوا للسيرفر في نداء واحد، والسيرفر
   بيرجّع كمان نفس أرقام الفترة اللي قبلها عشان أسهم الاتجاه.

   الرسومات SVG مكتوبة بإيدنا: مفيش مكتبة رسومات على تليفون ضعيف، ومفيش أي
   حاجة بتتقص على عرض ٣٦٠ بكسل. */

const nf = new Intl.NumberFormat('ar-EG');

type RangeKey = 'today' | '7d' | '30d' | 'month' | 'year' | 'all';
type GroupKey = 'day' | 'week' | 'month';

type Bucket = { bucket: string; views: number; visitors: number };
type PageRow = { path: string; views: number; visitors: number };
type InstallRow = { standalone: boolean; visitors: number };
type GateRow = { kind: string; events: number; visitors: number };
type ErrorRow = { ts: string; path: string; meta: { message?: string; ua?: string } | null };
type Counts = { views: number; visitors: number; sessions: number };
type Returning = { visitors: number; next_day?: number; within_week?: number };
type QRow = { question: string; main_class: string | null; sub_class: string | null; repeat_count: number; state: string };
type TopicRow = { main_class: string; questions: number; asked: number; gaps: number };

type Report = {
  totals: Counts & { joined: number };
  prev: Counts | null;
  single_page: number;
  prev_single_page: number;
  series: Bucket[];
  series_truncated: boolean;
  pages: PageRow[];
  install: InstallRow[];
  gate: GateRow[];
  errors: ErrorRow[];
  returning: Returning | null;
  prev_returning: { visitors: number; next_day: number } | null;
  questions: QRow[];
  gaps: QRow[];
  topics: TopicRow[];
  group: string;
};

const RANGES: { key: RangeKey; label: string; group: GroupKey }[] = [
  { key: 'today', label: 'اليوم', group: 'day' },
  { key: '7d', label: '٧ أيام', group: 'day' },
  { key: '30d', label: '٣٠ يوم', group: 'day' },
  { key: 'month', label: 'الشهر ده', group: 'day' },
  { key: 'year', label: 'السنة دي', group: 'month' },
  { key: 'all', label: 'كل الفترة', group: 'month' },
];

const GROUPS: { key: GroupKey; label: string }[] = [
  { key: 'day', label: 'يوم' },
  { key: 'week', label: 'أسبوع' },
  { key: 'month', label: 'شهر' },
];

function windowFor(key: RangeKey): { from: Date | null } {
  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);
  switch (key) {
    case 'today': {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      return { from: start };
    }
    case '7d':
      return { from: daysAgo(7) };
    case '30d':
      return { from: daysAgo(30) };
    case 'month':
      return { from: new Date(now.getFullYear(), now.getMonth(), 1) };
    case 'year':
      return { from: new Date(now.getFullYear(), 0, 1) };
    default:
      return { from: null };
  }
}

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

const STATE_LABELS: Record<string, string> = {
  no_retrieval: 'مفيش مصدر',
  refusal: 'رفض يجاوب',
  covered: 'اتجاوب',
};

function classLabel(key: string): string {
  return CLASS_LABELS[key] ?? key;
}

function pathLabel(path: string): string {
  const clean = path.split('?')[0];
  if (PATH_LABELS[clean]) return PATH_LABELS[clean];
  const head = '/' + (clean.split('/')[1] ?? '');
  return PATH_LABELS[head] ?? clean;
}

function bucketLabel(iso: string, group: GroupKey): string {
  const d = new Date(`${iso}T00:00:00`);
  if (group === 'month') return d.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });
  if (group === 'week') return `أسبوع ${d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}`;
  return d.toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' });
}

function when(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

const SERIES_PREVIEW = 21;

/* ── الرسومات ─────────────────────────────────────────────────────────── */

/** منحنى الزيارات: مساحة + خط، بيتقاس على أعلى قيمة، وما بيتقصش على ٣٦٠ بكسل. */
function TrendChart({ rows, group }: { rows: Bucket[]; group: GroupKey }) {
  if (rows.length === 0) return <p className="py-2 text-micro text-muted-ink">مفيش زيارات في الفترة دي.</p>;
  const W = 300;
  const H = 88;
  const pad = 6;
  const max = Math.max(1, ...rows.map((row) => row.views));
  const step = rows.length > 1 ? (W - pad * 2) / (rows.length - 1) : 0;
  const x = (index: number) => pad + index * step;
  const y = (value: number) => H - pad - (value / max) * (H - pad * 2);

  const line = rows.map((row, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)},${y(row.views).toFixed(1)}`).join(' ');
  const area = `${line} L${x(rows.length - 1).toFixed(1)},${H - pad} L${pad},${H - pad} Z`;

  const first = rows[0];
  const last = rows[rows.length - 1];

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-micro text-muted-ink">
        <span>أعلى يوم {nf.format(max)} زيارة</span>
        <span>{nf.format(rows.reduce((sum, row) => sum + row.views, 0))} زيارة في الفترة</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-[88px] w-full text-brand" preserveAspectRatio="none" role="img" aria-label="الزيارات">
        <defs>
          <linearGradient id="dtuArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#dtuArea)" />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div dir="ltr" className="mt-1 flex items-baseline justify-between text-micro text-muted-ink">
        <span>{bucketLabel(first.bucket, group)}</span>
        <span>{bucketLabel(last.bucket, group)}</span>
      </div>
    </div>
  );
}

/** أشرطة أفقية: الأطول = الأعلى قيمة، وبتكبر من اليمين لأن الاتجاه RTL. */
function BarList({ rows }: { rows: { label: string; value: number; sub?: string }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="min-w-0 truncate text-body-sm text-ink">{row.label}</span>
            <span className="shrink-0 text-micro font-semibold text-ink">
              {nf.format(row.value)}
              {row.sub ? <span className="ms-1 font-normal text-muted-ink">{row.sub}</span> : null}
            </span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${Math.max(4, Math.round((row.value / max) * 100))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** دونات صغير لجزئين: تطبيق مقابل متصفح. */
function SplitDonut({ app, browser }: { app: number; browser: number }) {
  const total = app + browser;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const share = total > 0 ? app / total : 0;
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 70 70" className="h-[70px] w-[70px] shrink-0" role="img" aria-label="تطبيق مقابل متصفح">
        <circle cx="35" cy="35" r={radius} fill="none" strokeWidth="10" className="stroke-track" />
        <circle
          cx="35"
          cy="35"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className="stroke-brand"
          strokeDasharray={`${(share * circumference).toFixed(1)} ${circumference.toFixed(1)}`}
          transform="rotate(-90 35 35)"
        />
      </svg>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 border-b border-hair/60 pb-1">
          <span className="text-body-sm text-ink">التطبيق المتثبت</span>
          <span className="text-body-sm font-semibold text-ink">{nf.format(app)}</span>
        </div>
        <div className="flex items-baseline justify-between gap-2 pt-1">
          <span className="text-body-sm text-ink">المتصفح</span>
          <span className="text-body-sm font-semibold text-ink">{nf.format(browser)}</span>
        </div>
        <p className="mt-1 text-micro text-muted-ink">
          {total > 0 ? `${nf.format(Math.round(share * 100))}٪ بيفتحوا التطبيق` : 'مفيش بيانات'}
        </p>
      </div>
    </div>
  );
}

/** قِمع التسجيل: شريطين على نفس المقياس. */
function Funnel({ shown, submitted }: { shown: number; submitted: number }) {
  const max = Math.max(1, shown);
  const rows = [
    { label: 'شافت البوابة', value: shown },
    { label: 'كمّلت التسجيل', value: submitted },
  ];
  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-body-sm text-ink">{row.label}</span>
            <span className="text-micro font-semibold text-ink">{nf.format(row.value)}</span>
          </div>
          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${Math.max(4, Math.round((row.value / max) * 100))}%` }}
            />
          </div>
        </div>
      ))}
      <p className="pt-0.5 text-micro text-muted-ink">
        {shown > 0 ? `${nf.format(Math.round((submitted / shown) * 100))}٪ كمّلوا التسجيل` : 'مفيش بيانات'}
      </p>
    </div>
  );
}

/* ── بطاقة رقم ─────────────────────────────────────────────────────────── */

type Trend = { direction: 'up' | 'down' | 'flat' | 'none'; text: string };

function trendOf(current: number, previous: number | null | undefined, kind: 'count' | 'rate' = 'count'): Trend {
  if (previous === null || previous === undefined) return { direction: 'none', text: '' };
  if (kind === 'rate') {
    const diff = Math.round(current - previous);
    if (diff === 0) return { direction: 'flat', text: 'زي الفترة اللي قبلها' };
    return { direction: diff > 0 ? 'up' : 'down', text: `${nf.format(Math.abs(diff))} نقطة` };
  }
  if (previous === 0) {
    return current > 0 ? { direction: 'up', text: 'جديد' } : { direction: 'flat', text: '' };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return { direction: 'flat', text: 'زي الفترة اللي قبلها' };
  return { direction: pct > 0 ? 'up' : 'down', text: `${nf.format(Math.abs(pct))}٪` };
}

function Kpi({ label, value, trend, invert = false }: { label: string; value: string; trend: Trend; invert?: boolean }) {
  const Icon = trend.direction === 'up' ? TrendingUp : trend.direction === 'down' ? TrendingDown : Minus;
  const good = invert ? 'down' : 'up';
  const tone =
    trend.direction === 'flat' || trend.direction === 'none'
      ? 'text-muted-ink'
      : trend.direction === good
        ? 'text-emerald-500'
        : 'text-destructive';
  return (
    <div className="flex min-h-[76px] flex-col justify-between rounded-2xl border border-hair bg-card p-2.5">
      <div className="text-micro text-muted-ink">{label}</div>
      <div className="mt-0.5 text-title font-bold text-ink">{value}</div>
      {trend.direction === 'none' ? (
        <div className="mt-0.5 text-micro text-muted-ink">—</div>
      ) : (
        <div className={`mt-0.5 flex items-center gap-1 text-micro font-semibold ${tone}`}>
          <Icon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{trend.text}</span>
        </div>
      )}
    </div>
  );
}

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-hair bg-card p-3.5">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="text-label font-semibold text-ink">{title}</h3>
        {hint ? <span className="shrink-0 text-micro text-muted-ink">{hint}</span> : null}
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-2 text-micro text-muted-ink">{children}</p>;
}

function Row({ label, value, sub, wrap = false }: { label: string; value: string; sub?: string; wrap?: boolean }) {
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
  const [range, setRange] = useState<RangeKey>('7d');
  const [group, setGroup] = useState<GroupKey>('day');
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsSql, setNeedsSql] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const load = useCallback(async (nextRange: RangeKey, nextGroup: GroupKey) => {
    setLoading(true);
    setError('');
    setNeedsSql(false);

    const { from } = windowFor(nextRange);
    const { data, error: err } = await supabase.rpc('app_report', {
      p_from: from ? from.toISOString() : null,
      p_to: null,
      p_group: nextGroup,
    });

    if (err) {
      const message = err.message || '';
      if (/does not exist|schema cache|find the function|relation|function/i.test(message)) {
        setNeedsSql(true);
      } else {
        setError('مش قادرين نقرا الأرقام دلوقتي.');
      }
      setReport(null);
      setLoading(false);
      return;
    }

    setReport((data as Report) ?? null);
    setShowAll(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load(range, group);
  }, [load, range, group]);

  function pickRange(next: RangeKey) {
    const preset = RANGES.find((item) => item.key === next);
    setRange(next);
    if (preset) setGroup(preset.group);
  }

  const series = useMemo(() => report?.series ?? [], [report]);
  const visibleSeries = showAll ? series : series.slice(Math.max(0, series.length - SERIES_PREVIEW));

  const install = useMemo(() => {
    const app = report?.install.find((row) => row.standalone)?.visitors ?? 0;
    const browser = report?.install.find((row) => !row.standalone)?.visitors ?? 0;
    return { app, browser };
  }, [report]);

  const gate = useMemo(() => {
    const shown = report?.gate.find((row) => row.kind === 'gate_view')?.visitors ?? 0;
    const submitted = report?.gate.find((row) => row.kind === 'gate_submit')?.visitors ?? 0;
    return { shown, submitted };
  }, [report]);

  const kpis = useMemo(() => {
    if (!report) return [];
    const t = report.totals;
    const prev = report.prev;
    const visitors = Number(t.visitors ?? 0);
    const singleRate = visitors > 0 ? (Number(report.single_page ?? 0) / visitors) * 100 : 0;
    const prevVisitors = Number(prev?.visitors ?? 0);
    const prevSingleRate = prevVisitors > 0 ? (Number(report.prev_single_page ?? 0) / prevVisitors) * 100 : null;
    const returnRate = visitors > 0 ? (Number(report.returning?.next_day ?? 0) / visitors) * 100 : 0;
    const prevReturnVisitors = Number(report.prev_returning?.visitors ?? 0);
    const prevReturnRate =
      prevReturnVisitors > 0 ? (Number(report.prev_returning?.next_day ?? 0) / prevReturnVisitors) * 100 : null;

    return [
      { label: 'الزوار', value: nf.format(visitors), trend: trendOf(visitors, prev?.visitors) },
      { label: 'الزيارات', value: nf.format(Number(t.views ?? 0)), trend: trendOf(Number(t.views ?? 0), prev?.views) },
      { label: 'الجلسات', value: nf.format(Number(t.sessions ?? 0)), trend: trendOf(Number(t.sessions ?? 0), prev?.sessions) },
      {
        label: 'زائر صفحة واحدة',
        value: `${nf.format(Math.round(singleRate))}٪`,
        trend: trendOf(singleRate, prevSingleRate, 'rate'),
        invert: true,
      },
      {
        label: 'رجوع تاني يوم',
        value: `${nf.format(Math.round(returnRate))}٪`,
        trend: trendOf(returnRate, prevReturnRate, 'rate'),
      },
      {
        label: 'إكمال التسجيل',
        value: `${nf.format(gate.shown > 0 ? Math.round((gate.submitted / gate.shown) * 100) : 0)}٪`,
        trend: { direction: 'none' as const, text: '' },
      },
    ];
  }, [report, gate]);

  const rangeLabel = RANGES.find((item) => item.key === range)?.label ?? '';
  const groupLabel = GROUPS.find((item) => item.key === group)?.label ?? '';

  return (
    <div className="space-y-3">
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {RANGES.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => pickRange(item.key)}
            className={`h-8 shrink-0 rounded-full px-3 text-micro font-semibold transition-colors ${
              range === item.key ? 'bg-brand text-brand-ink' : 'border border-hair bg-card text-muted-ink hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-micro text-muted-ink">تجميع</span>
          <div className="flex rounded-full border border-hair bg-card p-0.5">
            {GROUPS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setGroup(item.key)}
                className={`h-7 rounded-full px-2.5 text-micro font-semibold transition-colors ${
                  group === item.key ? 'bg-brand text-brand-ink' : 'text-muted-ink hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void load(range, group)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-hair bg-card px-3 text-micro font-semibold text-muted-ink hover:text-ink"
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
        <>
          <p className="px-1 text-body-sm text-ink-2">
            {rangeLabel}: <span className="font-semibold text-ink">{nf.format(report.totals.visitors)}</span> زائر ·{' '}
            <span className="font-semibold text-ink">{nf.format(report.totals.views)}</span> زيارة
          </p>

          <div className="grid grid-cols-2 gap-2">
            {kpis.map((item) => (
              <Kpi
                key={item.label}
                label={item.label}
                value={item.value}
                trend={item.trend}
                invert={'invert' in item && Boolean(item.invert)}
              />
            ))}
          </div>
        </>
      ) : null}

      <Card title="الزيارات" hint={`حسب ال${groupLabel}`}>
        {series.length === 0 ? (
          <Empty>مفيش زيارات متسجلة في الفترة دي.</Empty>
        ) : (
          <>
            <TrendChart rows={visibleSeries} group={group} />
            {series.length > SERIES_PREVIEW ? (
              <button
                type="button"
                onClick={() => setShowAll((value) => !value)}
                className="mt-1 inline-flex items-center gap-1 text-micro font-semibold text-brand"
              >
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showAll ? 'rotate-180' : ''}`} />
                {showAll ? 'أقل' : `عرض ${nf.format(series.length - SERIES_PREVIEW)} فترة كمان`}
              </button>
            ) : null}
            {report?.series_truncated ? (
              <p className="mt-1 text-micro text-muted-ink">الرسم بيوضّح آخر ٤٠٠ فترة.</p>
            ) : null}
          </>
        )}
      </Card>

      <Card title="أكثر الصفحات">
        {!report || report.pages.length === 0 ? (
          <Empty>لسه مفيش صفحات متسجلة.</Empty>
        ) : (
          <BarList
            rows={report.pages.map((row) => ({
              label: pathLabel(row.path),
              value: row.views,
              sub: `· ${nf.format(row.visitors)} زائر`,
            }))}
          />
        )}
      </Card>

      <Card title="تطبيق ولا متصفح">
        {!report || report.install.length === 0 ? (
          <Empty>لسه مفيش بيانات في الفترة دي.</Empty>
        ) : (
          <SplitDonut app={install.app} browser={install.browser} />
        )}
      </Card>

      <Card title="بوابة التسجيل" hint="ظهرت مقابل اتسلّمت">
        {!report || report.gate.length === 0 ? (
          <Empty>لسه مفيش بيانات في الفترة دي.</Empty>
        ) : (
          <Funnel shown={gate.shown} submitted={gate.submitted} />
        )}
      </Card>

      <Card title="أسئلة حنكش" hint="الأكثر تكرارًا">
        {!report || report.questions.length === 0 ? (
          <Empty>لسه مفيش أسئلة متسجلة في الفترة دي.</Empty>
        ) : (
          report.questions.map((row) => (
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
        {!report || report.gaps.length === 0 ? (
          <Empty>مفيش فجوات في الفترة دي.</Empty>
        ) : (
          report.gaps.map((row) => (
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
        {!report || report.topics.length === 0 ? (
          <Empty>لسه مفيش تصنيف للأسئلة في الفترة دي.</Empty>
        ) : (
          <BarList
            rows={report.topics.map((row) => ({
              label: classLabel(row.main_class),
              value: row.gaps,
              sub: `فجوة من ${nf.format(row.asked)}`,
            }))}
          />
        )}
      </Card>

      <Card title="الرجوع تاني" hint="جوّه الفترة المختارة">
        {!report || !report.returning || Number(report.returning.visitors ?? 0) === 0 ? (
          <Empty>لسه مفيش زوار كفاية في الفترة دي.</Empty>
        ) : (
          <>
            <Row
              label="اليوم اللي بعده"
              value={nf.format(Number(report.returning.next_day ?? 0))}
              sub={`من ${nf.format(Number(report.returning.visitors ?? 0))}`}
            />
            <Row
              label="خلال الأسبوع"
              value={nf.format(Number(report.returning.within_week ?? 0))}
              sub={`من ${nf.format(Number(report.returning.visitors ?? 0))}`}
            />
          </>
        )}
      </Card>

      <Card title="أخطاء حديثة">
        {!report || report.errors.length === 0 ? (
          <Empty>مفيش أخطاء مسجلة في الفترة دي. تمام.</Empty>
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
