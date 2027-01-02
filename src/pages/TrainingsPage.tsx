import { useEffect, useMemo, useState } from 'react';
import { useBackToClose } from '../hooks/useBackToClose';
import { createPortal } from 'react-dom';
import { RowsSkeleton } from '../components/Common/Skeleton';
import { FilterRow, FilterSelect } from '../components/Common/FilterSelect';
import { motion } from 'framer-motion';
import { CreativaBranches } from '../components/Trainings/CreativaBranches';
import {
  clearReminder,
  hasReminder,
  reminderAnchor,
  reminderFor,
  setReminder,
  useReminders,
  type Lead,
} from '../lib/reminders';
import creativaMark from '../assets/creativa-tile.png';
import {
  ArrowUpLeft,
  BellPlus,
  BellRing,
  CalendarDays,
  ChevronLeft,
  Clock,
  MapPin,
  X, Banknote, Briefcase, GraduationCap, HelpCircle, Infinity as AllIcon, MapPin, Monitor,} from 'lucide-react';
import {
  arDigits,
  deadlineLabel,
  fetchActiveTrainings,
  hasStarted,
  fullDate,
  hasDate,
  isPast,
  timeRangeLabel,
  whenLabel,
  feeStateOf,
  type Training,
  type TrainingKind,
} from '../lib/trainings';

/* ── التدريبات والإيفنتس: قايمة قصيرة، والتفاصيل عند الضغط ─────────────────
   كل حاجة كانت مفتوحة على الصفحة، فالصفحة بقت سكرول طويل ومحدش بيلاقي حاجة.
   دلوقتي السطر فيه العنوان بس وشارة صغيرة، والتفاصيل الكاملة بتفتح في شيت
   من تحت، وفيها زرار التقديم وزرار التقويم زي ما كانوا. */

type Segment = 'trainings' | 'courses' | 'events' | 'competitions' | 'creativa';

const SEGMENTS: Array<[Segment, string]> = [
  ['trainings', 'تدريبات'],
  ['courses', 'كورسات'],
  ['events', 'إيفنتات'],
  ['competitions', 'مسابقات'],
  ['creativa', 'كريتيفا'],
];

const KINDS_BY_SEGMENT: Record<Exclude<Segment, 'creativa'>, TrainingKind[]> = {
  trainings: ['training', 'internship'],
  courses: ['course'],
  events: ['event'],
  competitions: ['competition'],
};

type FeeFilter = 'all' | 'free' | 'paid' | 'unknown';
type WhoFilter = 'all' | 'students' | 'graduates';
type ModeFilter = 'all' | 'online' | 'onsite';

const matches = (haystack: string, words: string[]) => words.some((w) => haystack.includes(w));

/* تلات حالات للرسوم، والقراءة من الحالة المكتوبة لكل إعلان (feeStateOf)،
   مش من تحليل نص الرسوم: أي استنتاج من الكلام بيغلط مع أول صياغة جديدة. */
const isFree = (t: Training) => feeStateOf(t) === 'free';
const isPaid = (t: Training) => feeStateOf(t) === 'paid';
const isUnknownFee = (t: Training) => feeStateOf(t) === 'unknown';

function audienceOf(t: Training): { students: boolean; graduates: boolean } {
  const text = `${t.eligibility ?? ''} ${t.description ?? ''} ${t.title}`;
  return {
    students: matches(text, ['طالب', 'طلبة', 'طلاب', 'undergrad', 'student']),
    graduates: matches(text, ['خريج', 'خريجين', 'حديثي التخرج', 'graduate']),
  };
}

/* الحضور: بعض الإعلانات هجين (حضوري وأونلاين مع بعض)، ودي بتتحسب في
   الفلترين مش في واحد بس. */
function modeOf(t: Training): 'online' | 'onsite' | 'hybrid' | null {
  const text = `${t.mode ?? ''} ${t.location ?? ''}`;
  const online = matches(text, ['أونلاين', 'اونلاين', 'online', 'عن بعد']);
  const onsite = matches(text, ['حضوري', 'ميداني', 'في المقر', 'onsite', 'هجين']);
  if (online && onsite) return 'hybrid';
  if (online) return 'online';
  if (onsite) return 'onsite';
  return null;
}

function KindChip({ kind }: { kind: TrainingKind }) {
  const label =
    kind === 'course'
      ? 'كورس'
      : kind === 'event'
        ? 'إيفنت'
        : kind === 'competition'
          ? 'مسابقة'
          : kind === 'internship'
            ? 'إنترنشيب'
            : 'تدريب';
  return (
    <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[9px] font-semibold text-muted-ink">{label}</span>
  );
}

function Row({
  item,
  onOpen,
  muted,
  reminded,
}: {
  item: Training;
  onOpen: () => void;
  muted?: boolean;
  reminded?: boolean;
}) {
  const deadline = deadlineLabel(item);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-2.5 px-3.5 py-3 text-start transition-colors hover:bg-brand-tint/40 cursor-pointer"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-body-sm font-bold leading-snug text-ink">{item.title}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold text-muted-ink">
          <KindChip kind={item.kind} />
          {isFree(item) && (
            <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-400">
              مجاني
            </span>
          )}
          {isPaid(item) && (
            <span className="rounded-md bg-amber-500/12 px-1.5 py-0.5 text-amber-700 dark:text-amber-400">
              مدفوع
            </span>
          )}
          {/* الرسوم: بنكتب حالة بس لو الإعلان قالها. ساكت = مفيش شارة خالص،
              مش «مدفوع» ومش «الرسوم مش معلقة». */}
          {/* شرط زي «الفرقة النهائية بس» لازم يتقري على السطر نفسه: أغلب
              اللي بيتصفح مش في الفرقة النهائية، والضغطة الفاضية مكلفة. */}
          {item.notice && (
            <span className="rounded-md bg-brand/12 px-1.5 py-0.5 text-brand">{item.notice}</span>
          )}
          {/* المنبّه متفعّل: بيتقري على السطر نفسه، مش جوه الشيت. */}
          {reminded && (
            <span className="inline-flex items-center gap-0.5 rounded-md bg-brand/12 px-1.5 py-0.5 text-brand">
              <BellRing className="h-2.5 w-2.5" /> منبّه
            </span>
          )}
          {deadline && <span className="text-amber-700 dark:text-amber-400">{deadline}</span>}
          {/* بلا موعد تقديم: الشيب بيقول إنه ميعاد البداية، مش آخر موعد،
              عشان «النهاردة» لوحدها كانت بتتقري كأنها آخر يوم للتقديم. */}
          {!deadline && hasDate(item) && (
            <span>{muted ? whenLabel(item.starts_at) : `يبدأ ${whenLabel(item.starts_at)}`}</span>
          )}
        </span>
      </span>
      <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink" />
    </button>
  );
}

/** سطر بيقول المنبّه بيتحسب على أنهي تاريخ — عشان مفيش تخمين. */
function reminderLine(t: Training, kind: 'deadline' | 'start'): string {
  const iso = kind === 'deadline' ? t.deadline : t.starts_at;
  const label = kind === 'deadline' ? 'آخر ميعاد التقديم' : 'ميعاد البدء';
  return iso ? `${label}: ${fullDate(iso)}` : label;
}

function Detail({ item, onClose }: { item: Training; onClose: () => void }) {
  /* الرجوع في الموبايل يقفل الشيت، مش الصفحة. */
  useBackToClose(!!item, onClose);
  const deadline = deadlineLabel(item);
  const dated = hasDate(item);

  const meta: Array<[string, string]> = [];
  if (item.provider) meta.push(['الجهة', item.provider]);
  if (item.duration) meta.push(['المدة', item.duration]);
  if (item.eligibility) meta.push(['متاح لـ', item.eligibility]);
  if (item.mode) meta.push(['الحضور', item.mode]);
  if (item.fee) meta.push(['الرسوم', item.fee]);
  if (item.certificate) meta.push(['الشهادة', item.certificate]);
  if (item.supervisor) meta.push(['المشرف', item.supervisor]);
  if (item.prep) meta.push(['جهّز قبل التقديم', item.prep]);

  const anchor = reminderAnchor(item);

  /* الشيت بيترسم على body مباشرة: جوه شجرة الصفحة أي transform بيخلّي
     position: fixed يتحسب على الأب، والشيت كان بيطلع أطول من الشاشة
     ويفوّت الزراير تحت. والفوتر مثبّت، والمحتوى هو اللي بيسكرول. */
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center" dir="rtl">
      <button
        type="button"
        aria-label="اقفل"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
      />
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex max-h-[86vh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-3xl border border-hair bg-card"
      >
        <div className="flex items-start gap-2 border-b border-hair px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <KindChip kind={item.kind} />
              {isFree(item) && (
                <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-400">
                  مجاني
                </span>
              )}
              {isPaid(item) && (
                <span className="rounded-md bg-amber-500/12 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700 dark:text-amber-400">
                  مدفوع
                </span>
              )}
              {item.notice && (
                <span className="rounded-md bg-brand/12 px-1.5 py-0.5 text-[9px] font-semibold text-brand">
                  {item.notice}
                </span>
              )}
              {deadline && (
                <span className="rounded-md bg-amber-500/12 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700 dark:text-amber-400">
                  {deadline}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 text-title font-black leading-snug text-ink">{item.title}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-micro text-sub">
              {dated && timeRangeLabel(item.starts_at, item.ends_at) && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {timeRangeLabel(item.starts_at, item.ends_at)}
                </span>
              )}
              {item.location && (
                <span className="inline-flex min-w-0 items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="line-clamp-2">{item.location}</span>
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="اقفل"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-hair text-muted-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          <div className="text-micro font-semibold text-muted-ink">
            {dated ? fullDate(item.starts_at) : (item.dateNote ?? 'الميعاد لسه بيتأكد، وهننزّله أول ما يتثبت')}
          </div>
          {item.deadlineNote && (
            <div
              className={`mt-1 text-micro ${
                item.deadlineNoteTone === 'open'
                  ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                  : 'text-muted-ink'
              }`}
            >
              {item.deadlineNote}
            </div>
          )}

          {item.description && (
            <p className="mt-2.5 whitespace-pre-line text-body-sm leading-relaxed text-sub">
              {item.description}
            </p>
          )}

          {meta.length > 0 && (
            <dl className="mt-3 space-y-1.5 rounded-xl border border-hair bg-canvas px-3 py-2.5 text-label">
              {meta.map(([key, value]) => (
                <div key={key} className="flex gap-2">
                  <dt className="w-[5rem] shrink-0 text-muted-ink">{key}</dt>
                  <dd className="min-w-0 flex-1 leading-relaxed text-sub">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* الفوتر مثبّت: بيتشاف مهما طال الشرح، وفوق شريط التنقل. */}
        <div className="shrink-0 border-t border-hair bg-card px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-center gap-2">
            {item.application_url ? (
              <a
                href={item.application_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-3 text-body-sm font-semibold text-brand-ink"
              >
                <ArrowUpLeft className="h-4 w-4" />
                قدّم من هنا
              </a>
            ) : (
              /* مفيش لينك: بنقولها، مش بنسيب الفوتر فاضي. */
              <span className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-dashed border-hair px-3 text-micro font-semibold text-muted-ink">
                مفيش لينك تقديم في الإعلان
              </span>
            )}
            {anchor && (
              <div className="flex shrink-0 items-center gap-1">
                {(['day', 'hour'] as Lead[]).map((lead) => {
                  const on = Boolean(reminderFor(item.id, lead));
                  return (
                    <button
                      key={lead}
                      type="button"
                      aria-pressed={on}
                      onClick={() => (on ? clearReminder(item.id, lead) : setReminder(item, lead))}
                      className={`inline-flex h-10 items-center gap-1 rounded-xl border px-2 text-[11px] font-semibold cursor-pointer ${
                        on ? 'border-brand bg-brand-tint text-brand' : 'border-hair text-sub hover:text-ink'
                      }`}
                    >
                      {on ? <BellRing className="h-3.5 w-3.5" /> : <BellPlus className="h-3.5 w-3.5" />}
                      {lead === 'day' ? 'قبل يوم' : 'قبل ساعة'}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-muted-ink">
            {!anchor
              ? 'مفيش تاريخ في الإعلان، فمفيش منبّه يتحدد عليه.'
              : `${reminderLine(item, anchor.dueKind)} — المنبّه بيوصلك في الجرس.`}
          </p>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

function EmptyState({ missing }: { missing: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed border-hair bg-card px-4 py-8 text-center">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand">
        <CalendarDays className="h-5 w-5" />
      </div>
      <h3 className="mt-2.5 text-title font-bold text-ink">مفيش تدريبات أو إيفنتس منزّلة دلوقتي</h3>
      <p className="mx-auto mt-1 max-w-[19rem] text-body-sm text-sub">
        {missing
          ? 'الأدمن لسه بيفعّل صفحة التدريبات. أول ما ينزل تدريب أو إيفنت هيظهر هنا بميعاده ومكانه ولينك التقديم.'
          : 'هننزّل هنا كل تدريب وإيفنت جديد بميعاده ومكانه ولينك التقديم، وتقدر تضيفه للتقويم بضغطة.'}
      </p>
    </div>
  );
}

export function TrainingsPage() {
  const [segment, setSegment] = useState<Segment>('trainings');
  const [rows, setRows] = useState<Training[]>([]);
  const [missing, setMissing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<Training | null>(null);
  const [fee, setFee] = useState<FeeFilter>('all');
  const [who, setWho] = useState<WhoFilter>('all');
  const [mode, setMode] = useState<ModeFilter>('all');
  useReminders();

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await fetchActiveTrainings();
      if (!alive) return;
      setRows(res.rows);
      setMissing(res.missing);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const inSegment = useMemo(() => {
    if (segment === 'creativa') return [];
    const kinds = KINDS_BY_SEGMENT[segment];
    /* اللي بدأ خلاص مابيتعرضش: بيتخفي مش بيتمسح، والقاعدة من التاريخ. */
    return rows.filter((r) => kinds.includes(r.kind) && !hasStarted(r));
  }, [rows, segment]);

  /* الفلاتر من البيانات نفسها: بنعرض الفلتر بس لو فيه عناصر بتحققه. */
  const facets = useMemo(() => {
    const free = inSegment.filter(isFree).length;
    const paid = inSegment.filter(isPaid).length;
    const unknown = inSegment.filter(isUnknownFee).length;
    const students = inSegment.filter((t) => audienceOf(t).students).length;
    const graduates = inSegment.filter((t) => audienceOf(t).graduates).length;
    const online = inSegment.filter((t) => ['online', 'hybrid'].includes(modeOf(t) ?? '')).length;
    const onsite = inSegment.filter((t) => ['onsite', 'hybrid'].includes(modeOf(t) ?? '')).length;
    return { free, paid, unknown, students, graduates, online, onsite };
  }, [inSegment]);

  const visible = useMemo(() => {
    return inSegment.filter((t) => {
      if (fee === 'free' && !isFree(t)) return false;
      if (fee === 'paid' && !isPaid(t)) return false;
      if (fee === 'unknown' && !isUnknownFee(t)) return false;
      if (who !== 'all') {
        const a = audienceOf(t);
        if (who === 'students' && !a.students) return false;
        if (who === 'graduates' && !a.graduates) return false;
      }
      if (mode !== 'all') {
        const m = modeOf(t);
        if (m !== mode && m !== 'hybrid') return false;
      }
      return true;
    });
  }, [inSegment, fee, who, mode]);

  const { upcoming, past } = useMemo(() => {
    const up: Training[] = [];
    const old: Training[] = [];
    for (const item of visible) (isPast(item) ? old : up).push(item);
    /* الترتيب اللي الطالب محتاجه: اللي لسه مبداش وبيقدم عليه دلوقتي الأول،
       وفيه أولوية لمحافظة الطالب (المنوفية) زي ما طلب، وبعديه اللي بدأ خلاص
       ولسه شغال، وفي الآخر اللي معاده فات. جوه كل درجة، الأقرب ميعاد الأول. */
    const NOW = Date.now();
    const rank = (t: Training) => {
      const start = t.starts_at ? new Date(t.starts_at).getTime() : null;
      const deadline = t.deadline ? new Date(t.deadline).getTime() : null;
      const end = t.ends_at ? new Date(t.ends_at).getTime() : start;
      const pastDeadline = deadline !== null && deadline < NOW;
      const pastEvent = deadline === null && end !== null && end < NOW;
      if (pastDeadline || pastEvent) return 4e14 + (deadline ?? start ?? 0);
      const started = start !== null && start <= NOW;
      /* إعلان متظبّط يدويًا (priority) بياخد مكانه المحدد له فوق أي ترتيب
         تلقائي — ده اللي بيمشي على «الحاجة دي تبان فوق دلوقتي». */
      if (typeof t.priority === 'number') return -1e15 + t.priority * 1e12;
      const home = /المنوفية/.test(`${t.location ?? ''} ${t.provider ?? ''}`) ? 1 : 0;
      const bucket = home ? (started ? 1 : 0) : started ? 3 : 2;
      return bucket * 1e14 + (start ?? deadline ?? 1e13);
    };
    up.sort((a, b) => rank(a) - rank(b));
    old.sort((a, b) => rank(b) - rank(a));
    return { upcoming: up, past: old };
  }, [visible]);

  const activeFilters = (fee !== 'all' ? 1 : 0) + (who !== 'all' ? 1 : 0) + (mode !== 'all' ? 1 : 0);

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-6" dir="rtl">
      <header>
        <h1 className="text-head font-bold text-ink">التدريبات والإيفنتس</h1>
        <p className="mt-0.5 text-label text-sub">
          {segment === 'creativa'
            ? 'فروع كريتيفا (مراكز إبداع مصر الرقمية) في كل محافظة، بحساباتها الرسمية.'
            : `${arDigits(visible.length)} إعلان${
                activeFilters ? ` من ${arDigits(inSegment.length)}` : ''
              }، كل واحد بميعاده ولينك تقديمه.`}
        </p>
      </header>

      <div role="tablist" aria-label="نوع الإعلان" className="flex gap-1 rounded-xl border border-hair bg-card p-1">
        {SEGMENTS.map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={segment === key}
            type="button"
            onClick={() => {
              setSegment(key);
              setFee('all');
              setWho('all');
              setMode('all');
            }}
            className={`flex h-8 flex-1 items-center justify-center gap-1 rounded-lg text-micro font-semibold transition-colors cursor-pointer ${
              segment === key ? 'bg-brand text-brand-ink' : 'text-sub hover:text-ink'
            }`}
          >
            {/* لوجو كريتيفا جنب اسمها زي ما كان قبل إعادة الترتيب. */}
            {key === 'creativa' && (
              <img
                src={creativaMark}
                alt=""
                aria-hidden="true"
                className="h-[18px] w-[18px] shrink-0 rounded-[5px]"
              />
            )}
            {label}
          </button>
        ))}
      </div>

      {segment === 'creativa' ? (
        <CreativaBranches />
      ) : (
        <>
          {/* فلاتر منسدلة في صف واحد: السعر، الجمهور، المكان. كل واحد مقفول
              وبيبان عليه اختياره، والعدد جوه الاختيار نفسه. */}
          <FilterRow>
            <FilterSelect
              label="السعر"
              value={fee}
              onChange={(v) => setFee(v as FeeFilter)}
              options={[
                { value: 'all', label: 'كل الأسعار', icon: <AllIcon className="h-3.5 w-3.5" /> },
                ...(facets.free > 0
                  ? [{ value: 'free', label: 'مجاني', count: facets.free, icon: <Banknote className="h-3.5 w-3.5" /> }]
                  : []),
                ...(facets.paid > 0
                  ? [{ value: 'paid', label: 'مدفوع', count: facets.paid, icon: <Banknote className="h-3.5 w-3.5" /> }]
                  : []),
                ...(facets.unknown > 0
                  ? [{ value: 'unknown', label: 'الرسوم مش معلقة', count: facets.unknown, icon: <HelpCircle className="h-3.5 w-3.5" /> }]
                  : []),
              ]}
            />
            {(facets.students > 0 || facets.graduates > 0) && (
              <FilterSelect
                label="لمين"
                value={who}
                onChange={(v) => setWho(v as WhoFilter)}
                options={[
                  { value: 'all', label: 'كل الجمهور', icon: <AllIcon className="h-3.5 w-3.5" /> },
                  ...(facets.students > 0
                    ? [{ value: 'students', label: 'للطلبة', count: facets.students, icon: <GraduationCap className="h-3.5 w-3.5" /> }]
                    : []),
                  ...(facets.graduates > 0
                    ? [{ value: 'graduates', label: 'للخريجين', count: facets.graduates, icon: <Briefcase className="h-3.5 w-3.5" /> }]
                    : []),
                ]}
              />
            )}
            {(facets.online > 0 || facets.onsite > 0) && (
              <FilterSelect
                label="المكان"
                value={mode}
                onChange={(v) => setMode(v as ModeFilter)}
                options={[
                  { value: 'all', label: 'كل الأماكن', icon: <AllIcon className="h-3.5 w-3.5" /> },
                  ...(facets.online > 0
                    ? [{ value: 'online', label: 'أونلاين', count: facets.online, icon: <Monitor className="h-3.5 w-3.5" /> }]
                    : []),
                  ...(facets.onsite > 0
                    ? [{ value: 'onsite', label: 'حضوري', count: facets.onsite, icon: <MapPin className="h-3.5 w-3.5" /> }]
                    : []),
                ]}
              />
            )}
          </FilterRow>

          {loading ? (
            <RowsSkeleton rows={4} />
          ) : visible.length === 0 ? (
            activeFilters > 0 ? (
              <div className="rounded-2xl border border-dashed border-hair bg-card px-4 py-8 text-center">
                <p className="text-body-sm font-semibold text-sub">مفيش حاجة مطابقة للفلاتر دي.</p>
                <button
                  type="button"
                  onClick={() => {
                    setFee('all');
                    setWho('all');
                    setMode('all');
                  }}
                  className="mt-2 text-micro font-bold text-brand cursor-pointer"
                >
                  شيل الفلاتر
                </button>
              </div>
            ) : (
              <EmptyState missing={missing} />
            )
          ) : (
            <>
              <section className="overflow-hidden rounded-2xl border border-hair bg-card">
                <div className="divide-y divide-hair">
                  {upcoming.map((item) => (
                    <Row
                      key={item.id}
                      item={item}
                      reminded={hasReminder(item.id)}
                      onOpen={() => setOpen(item)}
                    />
                  ))}
                </div>
              </section>

              {past.length > 0 && (
                <details className="rounded-2xl border border-hair bg-card">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-3.5 py-2.5 text-micro font-semibold text-muted-ink">
                    خلصت ({arDigits(past.length)})
                    <ChevronLeft className="h-3.5 w-3.5 rotate-[-90deg]" />
                  </summary>
                  <div className="divide-y divide-hair border-t border-hair opacity-80">
                    {past.map((item) => (
                      <Row
                        key={item.id}
                        item={item}
                        muted
                        reminded={hasReminder(item.id)}
                        onOpen={() => setOpen(item)}
                      />
                    ))}
                  </div>
                </details>
              )}
            </>
          )}
        </>
      )}

      {open && (
        <Detail item={open} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
