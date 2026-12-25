import { supabase } from './supabase';
import { clockLabel, isMidnight } from './clock';

/* ── التدريبات والإيفنتس: النوع والقراءة والتواريخ ─────────────────────────
   الجدول في Supabase اسمه trainings. لحد ما الأدمن ينفّذ سكربت SQL
   (docs/sql/trainings.sql) القراءة بترجع missing=true والواجهة بتعرض
   الحالة الفاضية بدل ما تبان مكسورة. */

export type TrainingKind = 'training' | 'event' | 'course';

export interface Training {
  id: string;
  title: string;
  description: string | null;
  kind: TrainingKind;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  application_url: string | null;
  deadline: string | null;
  academic_year: string;
  department: string;
  is_active: boolean;
  created_at: string;
}

export const KIND_LABELS: Record<TrainingKind, string> = {
  training: 'تدريب',
  event: 'إيفنت',
  course: 'كورس',
};

export const KIND_ORDER: TrainingKind[] = ['training', 'event', 'course'];

export const YEAR_OPTIONS = [
  { id: 'all', label: 'كل الفرق' },
  { id: 'year1', label: 'الفرقة الأولى' },
  { id: 'year2', label: 'الفرقة الثانية' },
  { id: 'year3', label: 'الفرقة الثالثة' },
  { id: 'year4', label: 'الفرقة الرابعة' },
];

export const DEPARTMENT_OPTIONS = [
  { id: 'all', label: 'كل الأقسام' },
  { id: 'mechatronics', label: 'ميكاترونكس' },
  { id: 'hvac', label: 'تبريد وتكييف' },
  { id: 'autotronics', label: 'أوتوترونكس' },
  { id: 'manufacturing', label: 'اسطمبات وتصنيع' },
  { id: 'renewable', label: 'طاقة متجددة' },
  { id: 'it', label: 'تكنولوجيا المعلومات' },
  { id: 'general', label: 'لكل الأقسام' },
];

export function yearLabel(id: string): string {
  return YEAR_OPTIONS.find((y) => y.id === id)?.label ?? id;
}

export function departmentLabel(id: string): string {
  return DEPARTMENT_OPTIONS.find((d) => d.id === id)?.label ?? id;
}

interface FetchResult {
  rows: Training[];
  missing: boolean;
  error: string | null;
}

function looksMissing(message: string, code?: string): boolean {
  if (code === 'PGRST205' || code === '42P01') return true;
  return /does not exist|schema cache|relation .* not found/i.test(message);
}

/** الصفوف الظاهرة للطلاب: المفعّلة بس، مرتبة بالأقرب أولاً. */
export async function fetchActiveTrainings(): Promise<FetchResult> {
  const { data, error } = await supabase
    .from('trainings')
    .select('*')
    .eq('is_active', true)
    .order('starts_at', { ascending: true });

  if (error) {
    return { rows: [], missing: looksMissing(error.message, error.code), error: error.message };
  }
  return { rows: (data as Training[]) ?? [], missing: false, error: null };
}

/* ── التواريخ ─────────────────────────────────────────────────────────── */

const dayFmt = new Intl.DateTimeFormat('ar-EG', { day: 'numeric' });
const monthFmt = new Intl.DateTimeFormat('ar-EG', { month: 'long' });
const fullFmt = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
const shortFmt = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short' });
const timeFmt = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit' });

export const dayNumber = (iso: string) => dayFmt.format(new Date(iso));
export const monthName = (iso: string) => monthFmt.format(new Date(iso));
export const fullDate = (iso: string) => fullFmt.format(new Date(iso));
export const shortDate = (iso: string) => shortFmt.format(new Date(iso));
export const timeOf = (iso: string) => timeFmt.format(new Date(iso));

/**
 * موعد التدريب للعرض: التدريب بيتخزن بتاريخ + وقت، وبعضها متخزن على 12 بالليل
 * لأنه تاريخ بدء من غير ساعة (زي تدريب بيبدأ أول يوم في الشهر). في الحالة دي
 * بنعرض التاريخ من غير ساعة بدل «12:00 ص» اللي مش معناها حاجة.
 */
export function timeRangeLabel(startIso: string, endIso?: string | null): string | null {
  const start = new Date(startIso);
  if (isMidnight(start)) return null;
  const begin = clockLabel(start);
  if (!endIso) return begin;
  const end = new Date(endIso);
  return isMidnight(end) ? begin : `${begin} — ${clockLabel(end)}`;
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** فرق الأيام التقويمية بين النهاردة والميعاد (0 = النهاردة، 1 = بكرة). */
export function daysUntil(iso: string): number {
  const target = startOfDay(new Date(iso));
  const today = startOfDay(new Date());
  return Math.round((target - today) / 86_400_000);
}

export function whenLabel(iso: string): string {
  const d = daysUntil(iso);
  if (d < 0) return `فات من ${Math.abs(d) === 1 ? 'يوم' : `${Math.abs(d)} أيام`}`;
  if (d === 0) return 'النهاردة';
  if (d === 1) return 'بكرة';
  if (d === 2) return 'بعد يومين';
  if (d <= 10) return `بعد ${d} أيام`;
  return `بعد ${d} يوم`;
}

/** انتهى ولا لسه؟ المقارنة بنهاية التدريب لو موجودة، وإلا ببدايته. */
export function isPast(t: Training): boolean {
  const end = t.ends_at || t.starts_at;
  return new Date(end).getTime() < Date.now();
}

export function deadlineLabel(t: Training): string | null {
  if (!t.deadline) return null;
  const d = daysUntil(t.deadline);
  if (d < 0) return 'التقديم اتقفل';
  if (d === 0) return 'آخر يوم للتقديم النهاردة';
  if (d === 1) return 'آخر يوم للتقديم بكرة';
  return `آخر يوم للتقديم ${shortDate(t.deadline)}`;
}

/** البانر على الرئيسية بيظهر للحاجات اللي بتبدأ خلال 3 أيام. */
export function isSoon(t: Training): boolean {
  if (isPast(t)) return false;
  const d = daysUntil(t.starts_at);
  return d >= 0 && d <= 3;
}

/* ── ملف التقويم (.ics) ───────────────────────────────────────────────── */

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toUtcStamp(iso: string): string {
  const d = new Date(iso);
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** يبني VCALENDAR صالح: العنوان، البداية والنهاية، المكان، وتنبيه قبلها بساعة. */
export function buildIcs(t: Training): string {
  const start = toUtcStamp(t.starts_at);
  const endIso = t.ends_at || new Date(new Date(t.starts_at).getTime() + 60 * 60 * 1000).toISOString();
  const end = toUtcStamp(endIso);
  const kind = KIND_LABELS[t.kind] ?? 'تدريب';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DTU//Trainings//AR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${t.id}@dtu.app`,
    `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(t.title)}`,
    `DESCRIPTION:${escapeIcs(`${kind} من منصة DTU${t.description ? `\n\n${t.description}` : ''}`)}`,
    `LOCATION:${escapeIcs(t.location || '')}`,
    ...(t.application_url ? [`URL:${t.application_url}`] : []),
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(`${kind} ${t.title} بعد ساعة`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n') + '\r\n';
}

/** ينزّل ملف .ics على الجهاز؛ بيفتح في تقويم iOS وأندرويد وGoogle. */
export function downloadIcs(t: Training): void {
  const blob = new Blob([buildIcs(t)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dtu-${t.kind}-${t.id.slice(0, 8)}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
