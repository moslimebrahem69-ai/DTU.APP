import { toLatinDigits } from './numbers';
import { getSupabase } from './supabaseLazy';
import { clockLabel, isMidnight } from './clock';
import { FEE_STATES, type FeeState } from '../data/feeStates';

/* ── التدريبات والإيفنتس: النوع والقراءة والتواريخ ─────────────────────────
   الجدول في Supabase اسمه trainings. لحد ما الأدمن ينفّذ سكربت SQL
   (docs/sql/trainings.sql) القراءة بترجع missing=true والواجهة بتعرض
   الحالة الفاضية بدل ما تبان مكسورة. */

export type TrainingKind = 'training' | 'internship' | 'event' | 'competition' | 'course';

export interface Training {
  id: string;
  title: string;
  description: string | null;
  kind: TrainingKind;
  /** فاضي = الميعاد لسه بيتأكد، والكارت بيعرض كده بدل تاريخ مخترع */
  starts_at: string | null;
  ends_at: string | null;
  location: string | null;
  application_url: string | null;
  deadline: string | null;
  academic_year: string;
  department: string;
  is_active: boolean;
  created_at: string;
  /* تفاصيل بترن في الكارت لو موجودة (مش أعمدة في جدول Supabase) */
  provider?: string | null;
  duration?: string | null;
  eligibility?: string | null;
  certificate?: string | null;
  supervisor?: string | null;
  /** الحضور: ميداني أو أونلاين، والسكن، وإمتى بيتحددوا */
  mode?: string | null;
  /** الرسوم: التقديم مجاني وإيه اللي بيتدفع بعد القبول */
  fee?: string | null;
  /** التدريب مجاني بالكامل: بيتقرا شارة «مجاني» جنب التاريخ قبل ما الطالب يفتح الكارت */
  free?: boolean | null;
  /** اللي الطالب يجهزه قبل ما يفتح استمارة التقديم */
  prep?: string | null;
  /** حالة الرسوم: مكتوبة لكل إعلان في data/feeStates.ts، مش مستنتجة من نص */
  feeState?: FeeState | null;
  /** سطر قصير إلزامي على الكارت نفسه (زي «الفرقة النهائية بس») قبل ما حد يفتح */
  notice?: string | null;
  /** بديل السطر الافتراضي لو مفيش ميعاد */
  dateNote?: string | null;
  /** بديل شارة آخر موعد لو مفيش موعد معلن، أو تفاصيل موعد موجود */
  deadlineNote?: string | null;
  /** ترتيب يدوي في القايمة: الأصغر يطلع الأول. بيتحط للإعلان اللي لازم
   *  يبان فوق دلوقتي (زي برنامج مبداش ولسه بيقدم). اللي مالوش قيمة عادي. */
  priority?: number | null;
  /** 'open' = التقديم مفتوح (أخضر)، 'info' = معلومة عادية (رمادي) */
  deadlineNoteTone?: 'open' | 'info' | null;
}

/** في تاريخ محدد ولا لسه بيتأكد؟ */
export function hasDate(t: Training): t is Training & { starts_at: string } {
  return Boolean(t.starts_at);
}

export const KIND_LABELS: Record<TrainingKind, string> = {
  training: 'تدريب',
  internship: 'تدريب',
  event: 'إيفنت',
  competition: 'مسابقة',
  course: 'كورس',
};

export const KIND_ORDER: TrainingKind[] = ['training', 'internship', 'event', 'competition', 'course'];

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
  { id: 'general', label: 'مواد لكل الأقسام' },
];

export function yearLabel(id: string): string {
  return YEAR_OPTIONS.find((y) => y.id === id)?.label ?? id;
}

export function departmentLabel(id: string): string {
  return DEPARTMENT_OPTIONS.find((d) => d.id === id)?.label ?? id;
}

/* نص الإعلانات جاي من قاعدة البيانات، وصاحبه بيكتب أرقام عربي ساعات.
   بنعدّي الصفوف على قاعدة الأرقام قبل ما تتعرض، فالرقم العربي ما بيوصلش
   للشاشة حتى لو جاي من السيرفر. */
function latinizeDeep<T>(value: T): T {
  if (typeof value === 'string') return toLatinDigits(value) as unknown as T;
  if (Array.isArray(value)) return value.map((item) => latinizeDeep(item)) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) out[key] = latinizeDeep(item);
    return out as T;
  }
  return value;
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
  const supabase = await getSupabase();
  /* البذرة (~39 كيلو) في ملف لوحده: بتتحمّل مع النداء ده، مش مع أول رسم.
     ولو الملف ده مش موجود على السيرفر (ديبلوي جديد والطالب على نسخة قديمة)
     بنكمل بالصفوف اللي في قاعدة البيانات بدل ما الصفحة تقع. */
  let SEED_TRAININGS: Training[] = [];
  try {
    const seed = await import('../data/trainingsSeed');
    SEED_TRAININGS = seed.SEED_TRAININGS ?? [];
  } catch {
    SEED_TRAININGS = [];
  }
  const { data, error } = await supabase
    .from('trainings')
    .select('*')
    .eq('is_active', true)
    .order('starts_at', { ascending: true });

  /* الصفوف المنزّلة مع التطبيق بتظهر حتى لو الجدول لسه مش متعمل */
  if (error) {
    return {
      rows: latinizeDeep(SEED_TRAININGS),
      missing: looksMissing(error.message, error.code),
      error: error.message,
    };
  }

  const dbRows = (data as Training[]) ?? [];
  const seen = new Set(dbRows.map((row) => row.id));
  return {
    rows: latinizeDeep([...SEED_TRAININGS.filter((row) => !seen.has(row.id)), ...dbRows]),
    missing: false,
    error: null,
  };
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

/* أرقام عربية-هندية: عدّ الأيام لازم يشبه شارة التاريخ اللي جنبه (29 يناير) */
const AR_DIGITS = '0123456789';
export const arDigits = (value: number | string): string =>
  String(value).replace(/\d/g, (digit) => AR_DIGITS[Number(digit)]);

export function whenLabel(iso: string): string {
  const d = daysUntil(iso);
  if (d < 0) return `فات من ${Math.abs(d) === 1 ? 'يوم' : `${arDigits(Math.abs(d))} أيام`}`;
  if (d === 0) return 'النهاردة';
  /* ده تاريخ بداية، مش عدّاد: المواعيد بتتكتب بكلامها الطبيعي («بكرة»،
     «بعد يومين»)، والرقم بيتكتب لوحده بس في العدّادات. */
  if (d === 1) return 'بكرة';
  if (d === 2) return 'بعد يومين';
  if (d <= 10) return `بعد ${arDigits(d)} أيام`;
  return `بعد ${arDigits(d)} يوم`;
}

/** انتهى ولا لسه؟ المقارنة بنهاية التدريب لو موجودة، وإلا ببدايته. */
export function isPast(t: Training): boolean {
  if (!hasDate(t)) return false;
  const end = t.ends_at || t.starts_at;
  return new Date(end).getTime() < Date.now();
}

/** بدأ خلاص؟ الحاجة اللي بدأت مش بتظهر في القوايم. القاعدة بتتحسب من
 *  التاريخ كل تحميل، مش بتتطبق بإيد مرة واحدة، فبكرة بتنتهي لوحدها.
 *  اللي مالوش تاريخ بداية بيفضل ظاهر — مفيش إخفاء على المجهول. */
export function hasStarted(t: Training, now = new Date()): boolean {
  if (!hasDate(t)) return false;
  const start = new Date(t.starts_at).getTime();
  if (Number.isNaN(start)) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return start < today;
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
  if (!hasDate(t)) return false;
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
  if (!hasDate(t)) return '';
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
    `DESCRIPTION:${escapeIcs(`${kind} من DTU${t.description ? `\n\n${t.description}` : ''}`)}`,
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
  const ics = buildIcs(t);
  if (!ics) return;
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dtu-${t.kind}-${t.id.slice(0, 8)}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** حالة الرسوم لإعلان: الحقل الصريح، وبعده الجدول المكتوب بالإيد، وإلا «مش معلنة». */
export function feeStateOf(t: Training): FeeState {
  return t.feeState ?? FEE_STATES[t.id] ?? 'unknown';
}
