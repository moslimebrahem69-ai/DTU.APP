import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  AlertCircle,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Minus,
  Users,
  MousePointerClick,
  Timer,
  FileWarning,
  Repeat,
  UserCheck,
  BarChart3,
  Inbox,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { fillSeries } from '../../lib/seriesFill';
import { InstallStatsCard } from './InstallStatsCard';

/* ── التحليلات ───────────────────────────────────────────────────────────
   شاشة واحدة لكل اللي التطبيق بيسجله، ومحكومة بفترة واحدة. الفترة والتجميع
   بيتبعتوا للسيرفر في نداء واحد، والسيرفر بيرجّع كمان أرقام الفترة اللي
   قبلها عشان أسهم الاتجاه.

   كل الرسومات SVG مكتوبة بإيدنا: مفيش مكتبة رسومات على تليفون ضعيف، ومفيش
   حاجة بتتقص على 360 بكسل. */

const nf = new Intl.NumberFormat('ar-EG');

type RangeKey = 'today' | '7d' | '30d' | 'month' | 'year' | 'all';
type GroupKey = 'day' | 'week' | 'month';

type Bucket = { bucket: string; views: number; visitors: number; sessions: number; single: number };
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
  { key: '7d', label: '7 أيام', group: 'day' },
  { key: '30d', label: '30 يوم', group: 'day' },
  { key: 'month', label: 'الشهر', group: 'day' },
  { key: 'year', label: 'السنة', group: 'month' },
  { key: 'all', label: 'الكل', group: 'month' },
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
  if (group === 'month') return d.toLocaleDateString('ar-EG', { month: 'short', year: 'numeric' });
  if (group === 'week') return `أسبوع ${d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}`;
  return d.toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' });
}

function when(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

const SERIES_PREVIEW = 21;

/* ── قطع صغيرة ────────────────────────────────────────────────────────── */

function Sparkline({ values, className = '' }: { values: number[]; className?: string }) {
  const W = 120;
  const H = 30;
  const points = values.slice(-24);
  if (points.length === 0) return <div className={`h-[30px] ${className}`} />;

  const max = Math.max(1, ...points);
  const step = points.length > 1 ? W / (points.length - 1) : 0;
  const x = (i: number) => (points.length > 1 ? i * step : W / 2);
  const y = (v: number) => H - 2 - (v / max) * (H - 6);

  if (points.length === 1) {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className={`h-[30px] w-full text-brand ${className}`} preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1={H - 2} x2={W} y2={H - 2} stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <circle cx={W / 2} cy={y(points[0])} r="2.5" fill="currentColor" />
      </svg>
    );
  }

  const line = points.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${W},${H - 2} L0,${H - 2} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`h-[30px] w-full text-brand ${className}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={area} fill="currentColor" fillOpacity="0.14" />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** شريط قياس بسيط للمؤشرات اللي مالهاش سلسلة زمنية (نسب). */
function Gauge({ percent }: { percent: number }) {
  const value = Math.max(0, Math.min(100, percent));
  return (
    <div className="mt-2 flex h-[30px] items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, value)}%` }} />
      </div>
    </div>
  );
}

function DeltaChip({
  direction,
  text,
  good,
}: {
  direction: 'up' | 'down' | 'flat' | 'none';
  text: string;
  good?: boolean;
}) {
  if (direction === 'none' || !text) {
    return <span className="text-micro text-muted-ink">بدون مقارنة</span>;
  }
  if (direction === 'flat') {
    return <span className="text-micro font-semibold text-muted-ink">زي اللي قبلها</span>;
  }
  const Icon = direction === 'up' ? TrendingUp : TrendingDown;
  const tone =
    direction === 'flat' || good === undefined
      ? direction === 'flat'
        ? 'text-muted-ink'
        : 'text-muted-ink'
      : good
        ? 'text-emerald-600 dark:text-emerald-400'
        : 'text-destructive';
  return (
    <span className={`inline-flex items-center gap-1 text-micro font-semibold ${tone}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {text}
    </span>
  );
}

function Kpi({
  label,
  value,
  Icon,
  direction,
  delta,
  good,
  spark,
  gauge,
}: {
  label: string;
  value: string;
  Icon: typeof Users;
  direction: 'up' | 'down' | 'flat' | 'none';
  delta: string;
  good?: boolean;
  spark?: number[];
  gauge?: number;
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-hair bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-micro leading-tight text-muted-ink">{label}</span>
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="mt-1 text-xl font-bold leading-none tabular-nums text-ink">{value}</div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <DeltaChip direction={direction} text={delta} good={good} />
      </div>
      {spark ? <Sparkline values={spark} className="mt-1.5" /> : <Gauge percent={gauge ?? 0} />}
    </div>
  );
}

function Card({
  title,
  hint,
  action,
  children,
  className = '',
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-hair bg-card p-3.5 ${className}`}>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-label font-semibold text-ink">
            <span className="h-3 w-1 rounded-full bg-brand" />
            {title}
          </h3>
          {hint ? <p className="mt-0.5 ps-2.5 text-micro text-muted-ink">{hint}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

function Empty({ children, icon: Icon = Inbox }: { children: React.ReactNode; icon?: typeof Inbox }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-dashed border-hair px-2.5 py-2">
      <Icon className="h-3.5 w-3.5 shrink-0 text-muted-ink" />
      <p className="text-micro text-muted-ink">{children}</p>
    </div>
  );
}

/* ── الرسم الأساسي ────────────────────────────────────────────────────── */

function TrendChart({ rows, group }: { rows: Bucket[]; group: GroupKey }) {
  const W = 640;
  const H = 132;
  const max = Math.max(1, ...rows.map((row) => row.views));

  if (rows.length === 0) {
    return <Empty icon={BarChart3}>مفيش زيارات متسجلة في الفترة دي.</Empty>;
  }

  const step = rows.length > 1 ? W / (rows.length - 1) : 0;
  const x = (i: number) => (rows.length > 1 ? i * step : W / 2);
  const y = (v: number) => H - 1 - (v / max) * (H - 10);

  const line = rows.map((row, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(row.views).toFixed(1)}`).join(' ');
  const area =
    rows.length > 1
      ? `${line} L${W},${H - 1} L0,${H - 1} Z`
      : `M${W / 2},${y(rows[0].views)} L${W},${H - 1} L0,${H - 1} Z`;

  const first = rows[0];
  const last = rows[rows.length - 1];

  return (
    <div>
      <div className="flex gap-2">
        <div className="flex h-[132px] w-9 shrink-0 flex-col justify-between py-0.5 text-micro tabular-nums text-muted-ink sm:h-[176px]">
          <span>{nf.format(max)}</span>
          <span>{nf.format(Math.round(max / 2))}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[132px] w-full text-brand sm:h-[176px]" preserveAspectRatio="none" role="img" aria-label="الزيارات">
          <defs>
            <linearGradient id="dtuArea2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <line x1="0" x2={W} y1={y(max / 2)} y2={y(max / 2)} stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          <path d={area} fill="url(#dtuArea2)" />
          <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <circle cx={x(rows.length - 1)} cy={y(last.views)} r="3" fill="currentColor" />
          <line x1="0" x2={W} y1={H - 1} y2={H - 1} stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        </div>
      </div>
      <div className="mt-1.5 flex items-baseline justify-between ps-11 text-micro text-muted-ink">
        <span>{bucketLabel(last.bucket, group)}</span>
        <span>{bucketLabel(first.bucket, group)}</span>
      </div>
    </div>
  );
}

function BarList({ rows }: { rows: { label: string; value: number; sub?: string }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div>
      <div className="space-y-2.5">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="flex items-baseline gap-2">
              <span className="min-w-0 flex-1 truncate text-micro font-medium text-ink">{row.label}</span>
              {row.sub ? <span className="shrink-0 text-micro text-muted-ink">{row.sub}</span> : null}
              <span className="w-8 shrink-0 text-start text-micro font-semibold tabular-nums text-ink">
                {nf.format(row.value)}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-track">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${Math.max(3, Math.round((row.value / max) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-micro text-muted-ink">المقياس من 0 لـ {nf.format(max)}</p>
    </div>
  );
}

function SplitDonut({ app, browser }: { app: number; browser: number }) {
  const total = app + browser;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const share = total > 0 ? app / total : 0;
  const arc = total > 0 ? Math.max(circumference * 0.02, share * circumference) : 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div className="relative shrink-0">
          <svg viewBox="0 0 88 88" className="h-[88px] w-[88px]" role="img" aria-label="تطبيق مقابل متصفح">
            <circle cx="44" cy="44" r={radius} fill="none" strokeWidth="12" className="stroke-track" />
            {total > 0 ? (
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                strokeWidth="12"
                strokeLinecap="round"
                className="stroke-brand"
                strokeDasharray={`${arc.toFixed(1)} ${circumference.toFixed(1)}`}
                transform="rotate(-90 44 44)"
              />
            ) : null}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="text-label font-bold tabular-nums text-ink">
              {total > 0 ? `${nf.format(Math.round(share * 100))}%` : '—'}
            </span>
          </div>
        </div>

        <div className="grid min-w-0 flex-1 grid-cols-2 gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-micro text-muted-ink">
              <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
              التطبيق المتثبت
            </p>
            <p className="mt-0.5 text-xl font-bold tabular-nums leading-none text-ink">{nf.format(app)}</p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-micro text-muted-ink">
              <span className="h-2 w-2 shrink-0 rounded-full bg-track" />
              المتصفح
            </p>
            <p className="mt-0.5 text-xl font-bold tabular-nums leading-none text-ink">{nf.format(browser)}</p>
          </div>
        </div>
      </div>
      <p className="mt-2.5 text-micro text-muted-ink">
        {total > 0 ? 'نسبة اللي بيفتحوا التطبيق من إجمالي الزوار' : 'لسه مفيش زوار في الفترة دي'}
      </p>
    </div>
  );
}

function Funnel({ shown, submitted }: { shown: number; submitted: number }) {
  const max = Math.max(1, shown);
  const rate = shown > 0 ? Math.round((submitted / shown) * 100) : 0;
  const rows = [
    { label: 'شافت البوابة', value: shown },
    { label: 'كمّلت التسجيل', value: submitted },
  ];
  return (
    <div className="space-y-2.5">
      {rows.map((row, index) => (
        <div key={row.label}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-micro text-ink">{row.label}</span>
            <span className="text-micro font-semibold tabular-nums text-ink">{nf.format(row.value)}</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-track">
            <div
              className={`h-full rounded-full ${index === 0 ? 'bg-brand/45' : 'bg-brand'}`}
              style={{ width: `${Math.max(3, Math.round((row.value / max) * 100))}%` }}
            />
          </div>
        </div>
      ))}
      <p className="text-micro text-muted-ink">
        {shown > 0 ? `${nf.format(rate)}% كمّلوا التسجيل` : 'لسه محدش شاف البوابة في الفترة دي'}
      </p>
    </div>
  );
}

/* ── الشاشة ───────────────────────────────────────────────────────────── */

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

  /* الفترات اللي مفيها أحداث بترجع ناقصة من السيرفر، فبنكمّلها بأصفار عشان
     «7 أيام» ترسم 7 نقط مش نقطتين. */
  const series = useMemo(
    () =>
      fillSeries(
        report?.series ?? [],
        windowFor(range).from,
        ((report?.group as GroupKey) ?? group)
      ),
    [report, range, group]
  );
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
    const prevVisitors = Number(prev?.visitors ?? 0);

    const singleRate = visitors > 0 ? (Number(report.single_page ?? 0) / visitors) * 100 : 0;
    const prevSingleRate = prevVisitors > 0 ? (Number(report.prev_single_page ?? 0) / prevVisitors) * 100 : null;

    const returnRate = visitors > 0 ? (Number(report.returning?.next_day ?? 0) / visitors) * 100 : 0;
    const prevReturnVisitors = Number(report.prev_returning?.visitors ?? 0);
    const prevReturnRate =
      prevReturnVisitors > 0 ? (Number(report.prev_returning?.next_day ?? 0) / prevReturnVisitors) * 100 : null;

    const pct = (current: number, previous: number | null | undefined) => {
      if (previous === null || previous === undefined) return { direction: 'none' as const, text: '' };
      if (previous === 0) return current > 0 ? { direction: 'up' as const, text: 'جديد' } : { direction: 'none' as const, text: '' };
      const value = Math.round(((current - previous) / previous) * 100);
      if (value === 0) return { direction: 'flat' as const, text: 'زي اللي قبلها' };
      return { direction: value > 0 ? ('up' as const) : ('down' as const), text: `${nf.format(Math.abs(value))}%` };
    };
    const pts = (current: number, previous: number | null | undefined) => {
      if (previous === null || previous === undefined) return { direction: 'none' as const, text: '' };
      const diff = Math.round(current - previous);
      if (diff === 0) return { direction: 'flat' as const, text: 'زي اللي قبلها' };
      return { direction: diff > 0 ? ('up' as const) : ('down' as const), text: `${nf.format(Math.abs(diff))} نقطة` };
    };

    const visitorsTrend = pct(visitors, prev?.visitors);
    const viewsTrend = pct(Number(t.views ?? 0), prev?.views);
    const sessionsTrend = pct(Number(t.sessions ?? 0), prev?.sessions);
    const singleTrend = pts(singleRate, prevSingleRate);
    const returnTrend = pts(returnRate, prevReturnRate);

    return [
      {
        label: 'الزوار',
        value: nf.format(visitors),
        Icon: Users,
        ...visitorsTrend,
        good: visitorsTrend.direction === 'up',
        spark: series.map((b) => Number(b.visitors ?? 0)),
      },
      {
        label: 'الزيارات',
        value: nf.format(Number(t.views ?? 0)),
        Icon: MousePointerClick,
        ...viewsTrend,
        good: viewsTrend.direction === 'up',
        spark: series.map((b) => Number(b.views ?? 0)),
      },
      {
        label: 'الجلسات',
        value: nf.format(Number(t.sessions ?? 0)),
        Icon: Timer,
        ...sessionsTrend,
        good: sessionsTrend.direction === 'up',
        spark: series.map((b) => Number(b.sessions ?? 0)),
      },
      {
        label: 'زائر صفحة واحدة',
        value: `${nf.format(Math.round(singleRate))}%`,
        Icon: FileWarning,
        ...singleTrend,
        good: singleTrend.direction === 'down',
        spark: series.map((b) => (Number(b.visitors ?? 0) > 0 ? (Number(b.single ?? 0) / Number(b.visitors)) * 100 : 0)),
      },
      {
        label: 'رجوع تاني يوم',
        value: `${nf.format(Math.round(returnRate))}%`,
        Icon: Repeat,
        ...returnTrend,
        good: returnTrend.direction === 'up',
        gauge: returnRate,
      },
      {
        label: 'إكمال التسجيل',
        value: `${nf.format(gate.shown > 0 ? Math.round((gate.submitted / gate.shown) * 100) : 0)}%`,
        Icon: UserCheck,
        direction: 'none' as const,
        text: '',
        gauge: gate.shown > 0 ? (gate.submitted / gate.shown) * 100 : 0,
      },
    ];
  }, [report, gate, series]);

  const rangeLabel = RANGES.find((item) => item.key === range)?.label ?? '';
  const groupLabel = GROUPS.find((item) => item.key === group)?.label ?? '';

  return (
    <div className="space-y-4">
      {/* العنوان والفترة في سطر واحد على الشاشات الكبيرة */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-title font-bold text-ink">التحليلات</h2>
            <p className="mt-0.5 text-micro text-muted-ink">
              {report
                ? `${rangeLabel} · ${nf.format(report.totals.visitors)} زائر · ${nf.format(report.totals.views)} زيارة`
                : 'بنجمع الأرقام…'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void load(range, group)}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-hair bg-card px-3 text-micro font-semibold text-muted-ink transition-colors hover:text-ink lg:hidden"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            تحديث
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap gap-1 lg:flex-none">
            {RANGES.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => pickRange(item.key)}
                className={`h-8 shrink-0 rounded-full px-2.5 text-micro font-semibold transition-colors sm:px-3 ${
                  range === item.key
                    ? 'bg-brand text-brand-ink shadow-sm'
                    : 'border border-hair bg-card text-muted-ink hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void load(range, group)}
            className="hidden h-8 shrink-0 items-center gap-1.5 rounded-full border border-hair bg-card px-3 text-micro font-semibold text-muted-ink transition-colors hover:text-ink lg:inline-flex"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            تحديث
          </button>
        </div>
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

      {/* الأرقام */}
      {report ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {kpis.map((item) => (
            <Kpi
              key={item.label}
              label={item.label}
              value={item.value}
              Icon={item.Icon}
              direction={item.direction}
              delta={item.text}
              good={item.good}
              spark={'spark' in item ? item.spark : undefined}
              gauge={'gauge' in item ? item.gauge : undefined}
            />
          ))}
        </div>
      ) : null}

      {/* عدّاد التثبيت: الرقم اللي بيجاوب «كام طالب مثبّت التطبيق» */}
      <InstallStatsCard />

      <div className="grid items-start gap-3 lg:grid-cols-2">
        <Card
          title="الزيارات"
          className="lg:col-span-2"
          action={
            <div className="flex rounded-full border border-hair bg-canvas p-0.5">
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
          }
        >
          <TrendChart rows={visibleSeries} group={group} />
          {series.length > SERIES_PREVIEW ? (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="mt-1.5 inline-flex items-center gap-1 text-micro font-semibold text-brand"
            >
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showAll ? 'rotate-180' : ''}`} />
              {showAll ? 'أقل' : `عرض ${nf.format(series.length - SERIES_PREVIEW)} فترة كمان`}
            </button>
          ) : null}
          {report?.series_truncated ? <p className="mt-1 text-micro text-muted-ink">الرسم بيوضّح آخر 400 فترة.</p> : null}
        </Card>

        </div>

        <div className="gap-3 lg:columns-2">
        <Card title="أكثر الصفحات" className="mb-3 break-inside-avoid">
          {!report || report.pages.length === 0 ? (
            <Empty>لسه مفيش صفحات متسجلة في الفترة دي.</Empty>
          ) : (
            <BarList
              rows={report.pages.map((row) => ({
                label: pathLabel(row.path),
                value: row.views,
                sub: `${nf.format(row.visitors)} زائر`,
              }))}
            />
          )}
        </Card>

        <Card title="تطبيق ولا متصفح" className="mb-3 break-inside-avoid">
          {!report || report.install.length === 0 ? (
            <Empty>لسه مفيش بيانات في الفترة دي.</Empty>
          ) : (
            <SplitDonut app={install.app} browser={install.browser} />
          )}
        </Card>

        <Card title="بوابة التسجيل" hint="ظهرت مقابل اتسلّمت" className="mb-3 break-inside-avoid">
          {!report || report.gate.length === 0 ? (
            <Empty>لسه مفيش بيانات في الفترة دي.</Empty>
          ) : (
            <Funnel shown={gate.shown} submitted={gate.submitted} />
          )}
        </Card>

        <Card title="الرجوع تاني" hint="جوّه الفترة المختارة" className="mb-3 break-inside-avoid">
          {!report || !report.returning || Number(report.returning.visitors ?? 0) === 0 ? (
            <Empty>لسه مفيش زوار كفاية في الفترة دي.</Empty>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-micro text-ink">رجعوا اليوم اللي بعده</span>
                <span className="text-micro font-semibold tabular-nums text-ink">
                  {nf.format(Number(report.returning.next_day ?? 0))}
                  <span className="ms-1 font-normal text-muted-ink">من {nf.format(Number(report.returning.visitors ?? 0))}</span>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-micro text-ink">رجعوا خلال الأسبوع</span>
                <span className="text-micro font-semibold tabular-nums text-ink">
                  {nf.format(Number(report.returning.within_week ?? 0))}
                  <span className="ms-1 font-normal text-muted-ink">من {nf.format(Number(report.returning.visitors ?? 0))}</span>
                </span>
              </div>
            </div>
          )}
        </Card>

        <Card title="أسئلة حنكش" hint="الأكثر تكرارًا" className="mb-3 break-inside-avoid">
          {!report || report.questions.length === 0 ? (
            <Empty>لسه مفيش أسئلة متسجلة في الفترة دي.</Empty>
          ) : (
            <div className="space-y-1.5">
              {report.questions.map((row) => (
                <div key={row.question} className="flex items-baseline justify-between gap-2 border-t border-hair/60 pt-1.5 first:border-t-0 first:pt-0">
                  <span className="line-clamp-2 min-w-0 text-micro text-ink">{row.question}</span>
                  <span className="shrink-0 text-micro font-semibold tabular-nums text-ink">
                    {nf.format(row.repeat_count)}
                    <span className="ms-1 font-normal text-muted-ink">{STATE_LABELS[row.state] ?? row.state}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="فجوات المعرفة" hint="اتسألت وما اتغطتش" className="mb-3 break-inside-avoid">
          {!report || report.gaps.length === 0 ? (
            <Empty>مفيش فجوات في الفترة دي.</Empty>
          ) : (
            <div className="space-y-1.5">
              {report.gaps.map((row) => (
                <div key={row.question} className="flex items-baseline justify-between gap-2 border-t border-hair/60 pt-1.5 first:border-t-0 first:pt-0">
                  <span className="line-clamp-2 min-w-0 text-micro text-ink">{row.question}</span>
                  <span className="shrink-0 text-micro font-semibold tabular-nums text-ink">
                    {nf.format(row.repeat_count)}
                    <span className="ms-1 font-normal text-muted-ink">{STATE_LABELS[row.state] ?? row.state}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="أقل المواضيع تغطية" className="mb-3 break-inside-avoid">
          {!report || report.topics.length === 0 ? (
            <Empty>لسه مفيش تصنيف للأسئلة في الفترة دي.</Empty>
          ) : (
            <BarList
              rows={report.topics.map((row) => ({
                label: classLabel(row.main_class),
                value: row.gaps,
                sub: `من ${nf.format(row.asked)}`,
              }))}
            />
          )}
        </Card>

        </div>

        <Card title="أخطاء حديثة">
          {!report || report.errors.length === 0 ? (
            <Empty>مفيش أخطاء مسجلة في الفترة دي.</Empty>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {report.errors.map((row, index) => (
                <div key={`${row.ts}-${index}`} className="rounded-xl border border-hair/70 px-2.5 py-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-micro text-muted-ink">{pathLabel(row.path)}</span>
                    <span className="text-micro text-muted-ink">{when(row.ts)}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-micro text-ink" dir="ltr">
                    {row.meta?.message ?? 'خطأ بدون رسالة'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
  );
}
