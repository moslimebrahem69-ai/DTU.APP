import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import {
  CalendarDays,
  ChevronDown,
  Clock,
  Download,
  FlaskConical,
  MapPin,
  User,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { PrintableSchedule } from '../components/Schedule/PrintableSchedule';
import { PERIODS, DAYS_MAP, SCHEDULE_DATA, type ScheduleItem } from '../data/scheduleData';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { arNum, countLabel } from '../lib/projects';

type DayKey = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday';

const SLOT_FORMS = { one: 'محاضرة', two: 'محاضرتين', few: 'محاضرات', many: 'محاضرة' };

/** «09:00» أو «02:00» (بعد الظهر) → «٩:٠٠ ص» / «٢:٠٠ م». */
function to24(hhmm: string): { h: number; m: number } {
  const [rawH, rawM] = hhmm.split(':').map(Number);
  // الجدول مكتوب بنظام 12 ساعة: 09–12 صباحاً/ظهراً، و01–06 بعد الظهر. أي رقم 13+ أصلاً 24 ساعة.
  const h = rawH >= 13 ? rawH : rawH <= 6 ? rawH + 12 : rawH;
  return { h, m: rawM || 0 };
}

/** الوقت بيتقسم جزئين: الأرقام في span باتجاه LTR عشان الساعة والدقيقة ميتقلبوش، واللاحقة لوحدها. */
function clock(hhmm: string): { hm: string; suffix: string } {
  const { h, m } = to24(hhmm);
  const suffix = h >= 12 && h < 24 ? 'م' : 'ص';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  // الساعة بأرقام لاتينية: الصفر العربي نقطة بتختفي على 12px، والوقت بيتقرا غلط.
  const mm = String(m).padStart(2, '0');
  return { hm: `${hour12}:${mm}`, suffix };
}

/** بداية أول فترة ونهاية آخر فترة في الحصة. */
function slotTimes(item: ScheduleItem): { start: { hm: string; suffix: string }; end: { hm: string; suffix: string } } | null {
  const periods = PERIODS.filter((p) => item.periods.includes(p.period));
  if (periods.length === 0) return null;
  const first = periods[0].time.split(' - ')[0];
  const last = periods[periods.length - 1].time.split(' - ')[1];
  return { start: clock(first), end: clock(last) };
}

/** محاضرة / معمل / سكشن — الشكل بيفرق بينهم من غير ما تقرا الكلام. */
function slotKind(item: ScheduleItem): { label: string; tone: string; dot: string } {
  if (item.type === 'lecture') {
    return {
      label: 'محاضرة',
      tone: 'bg-brand-tint text-brand border-brand-hair',
      dot: 'bg-brand',
    };
  }
  if ((item.location ?? '').includes('معمل')) {
    return {
      label: 'معمل',
      tone: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400',
      dot: 'bg-amber-500',
    };
  }
  return {
    label: 'سكشن',
    tone: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  };
}

/** المكان بيتعرض بس لو بيضيف معلومة: «معمل PLC» جوه حصة PLC تكرار، «معمل ت حاسب ١» مش تكرار. */
function placeAddsInfo(item: ScheduleItem): boolean {
  const loc = (item.location ?? '').trim();
  if (!loc) return false;
  const bare = loc
    .replace(/^(معمل|مدرج|قاعة|ق)\s+/u, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^ال/u, '');
  const course = item.course.replace(/\s+/g, ' ').trim().replace(/^ال/u, '');
  return bare.toLowerCase() !== course.toLowerCase();
}

function SlotRow({ item, last }: { item: ScheduleItem; last: boolean }) {
  const times = slotTimes(item);
  const kind = slotKind(item);
  const Icon = kind.label === 'معمل' ? FlaskConical : Clock;

  return (
    <li className="flex items-stretch">
      {/* عمود الوقت: العمود الفقري للجدول */}
      <div className="w-[4.1rem] shrink-0 pt-2 text-end">
        {times ? (
          <>
            <div className="whitespace-nowrap text-body font-bold leading-tight text-ink">
              <span dir="ltr" className="tnum">{times.start.hm}</span>{' '}
              <span className="text-label font-bold text-sub">{times.start.suffix}</span>
            </div>
            <div className="mt-0.5 whitespace-nowrap text-label font-medium leading-tight text-sub">
              <span dir="ltr" className="tnum">{times.end.hm}</span>{' '}
              <span>{times.end.suffix}</span>
            </div>
          </>
        ) : (
          <div className="text-label text-muted-ink">—</div>
        )}
      </div>

      {/* الخط والنقطة */}
      <div className="relative w-4 shrink-0">
        <span className={`absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-hair ${last ? 'h-4' : ''}`} />
        <span
          className={`absolute left-1/2 top-[0.95rem] h-2 w-2 -translate-x-1/2 rounded-full ring-2 ring-card ${kind.dot}`}
        />
      </div>

      {/* الحصة */}
      <div className="min-w-0 flex-1 pb-2.5">
        <div className="rounded-xl border border-hair bg-card px-2.5 py-2">
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center rounded-full border px-1.5 py-px text-micro font-semibold ${kind.tone}`}>
              {kind.label}
            </span>
            <span className="ms-auto inline-flex items-center gap-0.5 text-micro text-muted-ink tnum">
              <Icon className="h-2.5 w-2.5" />
              {item.periods.length > 1 ? `فترات ${item.periods.join('، ')}` : `فترة ${arNum(item.periods[0])}`}
            </span>
          </div>

          <h3 className="mt-1 text-body font-bold leading-snug text-ink">{item.course}</h3>

          {(item.instructor || placeAddsInfo(item)) && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-micro text-sub">
              {item.instructor && (
                <span className="inline-flex min-w-0 items-center gap-1">
                  <User className="h-2.5 w-2.5 shrink-0 text-muted-ink" />
                  <span className="truncate">{item.instructor}</span>
                </span>
              )}
              {placeAddsInfo(item) && (
                <span className="inline-flex min-w-0 items-center gap-1 rounded-md bg-canvas/80 px-1 py-px">
                  <MapPin className="h-2.5 w-2.5 shrink-0 text-muted-ink" />
                  <span className="truncate font-semibold text-ink">{item.location}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export function SchedulePage() {
  const { animationsEnabled } = useTheme();
  const { profile } = useStudentProfile();
  const [selectedSection, setSelectedSection] = useState<number>(profile?.section ?? 1);
  const [selectedDay, setSelectedDay] = useState<DayKey | 'ALL'>('ALL');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const scheduleRef = useRef<HTMLDivElement>(null);
  const daysRef = useRef<HTMLDivElement>(null);
  const [daysOverflow, setDaysOverflow] = useState(false);

  // لما الأيام تزيد عن العرض (320 مثلاً) بنطفي آخر بكسلات الشريط عشان يبان إن فيه كمان
  useEffect(() => {
    const el = daysRef.current;
    if (!el) return;
    const check = () => setDaysOverflow(el.scrollWidth - el.clientWidth > 4);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const todayKey = (): DayKey => {
    const idx = new Date().getDay();
    return idx >= 1 && idx <= 4 ? (['Monday', 'Tuesday', 'Wednesday', 'Thursday'][idx - 1] as DayKey) : 'Monday';
  };

  const filteredSchedule = useMemo(
    () =>
      SCHEDULE_DATA.filter((item) => {
        if (selectedDay !== 'ALL' && item.day !== selectedDay) return false;
        if (selectedSection !== 0 && item.type === 'section' && item.sections) {
          return item.sections.includes(selectedSection);
        }
        return true;
      }),
    [selectedSection, selectedDay]
  );

  const fullScheduleForPrint = useMemo(
    () =>
      SCHEDULE_DATA.filter((item) => {
        if (selectedSection !== 0 && item.type === 'section' && item.sections) {
          return item.sections.includes(selectedSection);
        }
        return true;
      }),
    [selectedSection]
  );

  async function handleDownload() {
    if (!scheduleRef.current || selectedSection === 0) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(scheduleRef.current, { quality: 1, pixelRatio: 2, backgroundColor: '#ffffff' });
      download(dataUrl, `DTU-Schedule-Section-${selectedSection}.png`);
    } catch {
      /* التنزيل فشل من غير ما نكسر الصفحة */
    } finally {
      setIsDownloading(false);
    }
  }

  const days = selectedDay === 'ALL' ? DAYS_MAP : DAYS_MAP.filter((d) => d.key === selectedDay);
  const totalSlots = filteredSchedule.length;

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-4">
      <PrintableSchedule
        ref={scheduleRef}
        sectionNumber={selectedSection}
        scheduleData={fullScheduleForPrint}
        periods={PERIODS}
      />

      {/* العنوان + إجراءات هادية */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-head font-bold text-ink">الجدول</h1>
            <p className="mt-0.5 text-label text-sub">
              {profile?.yearId === 'year2' && profile?.deptId === 'mechatronics'
                ? 'الفرقة الثانية · ميكاترونكس'
                : 'جدول المحاضرات والسكاشن'}{' '}
              ·{' '}
              {countLabel(totalSlots, SLOT_FORMS)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {selectedSection !== 0 && (
              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                aria-label="تنزيل الجدول صورة"
                className="grid h-8 w-8 place-items-center rounded-[10px] border border-hair bg-card text-sub transition-colors hover:border-brand/40 hover:text-ink disabled:opacity-50 cursor-pointer"
              >
                <Download className={`h-3.5 w-3.5 ${isDownloading ? 'animate-pulse' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setPickerOpen((open) => !open)}
              className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-hair bg-card px-2 text-label font-semibold text-sub transition-colors hover:border-brand/40 hover:text-ink cursor-pointer"
            >
              سكشن {selectedSection === 0 ? 'الكل' : arNum(selectedSection)}
              <ChevronDown className={`h-3 w-3 transition-transform ${pickerOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {pickerOpen && (
          <div className="mt-2 rounded-2xl border border-hair bg-card p-2">
            <div className="mb-1.5 px-0.5 text-micro font-semibold text-muted-ink">
              {selectedSection === profile?.section
                ? 'ده سكشنك من ملفك. غيّره لو بتحضر في مكان تاني.'
                : 'بتشوف جدول سكشن تاني دلوقتي.'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedSection(0)}
                className={`h-8 rounded-[10px] border px-2.5 text-label font-semibold transition-colors cursor-pointer ${
                  selectedSection === 0
                    ? 'border-brand bg-brand text-brand-ink'
                    : 'border-hair bg-card text-sub hover:border-brand/40'
                }`}
              >
                الكل
              </button>
              {Array.from({ length: 13 }, (_, i) => i + 1).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSelectedSection(sec)}
                  className={`h-8 w-9 rounded-[10px] border text-label font-bold transition-colors cursor-pointer tnum ${
                    selectedSection === sec
                      ? 'border-brand bg-brand text-brand-ink'
                      : 'border-hair bg-card text-sub hover:border-brand/40'
                  }`}
                >
                  {arNum(sec)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* شريط الأيام: التحكم الأساسي */}
      <div className="sticky top-14 z-10 -mx-0.5 bg-background/95 px-0.5 py-1 backdrop-blur">
        <div className="flex items-center gap-1">
          <div
            ref={daysRef}
            className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={
              daysOverflow
                ? {
                    maskImage: 'linear-gradient(to left, #000 90%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to left, #000 90%, transparent 100%)',
                  }
                : undefined
            }
          >
            <button
              type="button"
              onClick={() => setSelectedDay('ALL')}
              className={`h-8 shrink-0 whitespace-nowrap rounded-[10px] border px-2 text-label font-semibold transition-colors cursor-pointer ${
                selectedDay === 'ALL'
                  ? 'border-ink bg-ink text-background'
                  : 'border-hair bg-card text-sub hover:border-brand/40'
              }`}
            >
              الكل
            </button>
            {DAYS_MAP.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDay(d.key as DayKey)}
                className={`h-8 shrink-0 whitespace-nowrap rounded-[10px] border px-2 text-label font-semibold transition-colors cursor-pointer ${
                  selectedDay === d.key
                    ? 'border-brand bg-brand text-brand-ink'
                    : 'border-hair bg-card text-sub hover:border-brand/40'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSelectedDay(todayKey())}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[10px] border border-hair bg-card px-1.5 text-label font-semibold text-brand transition-colors hover:border-brand/40 cursor-pointer"
          >
            <CalendarDays className="h-3 w-3" />
            اليوم
          </button>
        </div>
      </div>

      {/* الأيام كخط زمني */}
      <div className="space-y-3">
        {days.map((d, index) => {
          const dayItems = filteredSchedule
            .filter((item) => item.day === d.key)
            .slice()
            .sort((a, b) => a.periods[0] - b.periods[0]);

          return (
            <motion.section
              key={d.key}
              initial={animationsEnabled ? { opacity: 0, y: 8 } : {}}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: Math.min(index * 0.04, 0.2) }}
              className="overflow-hidden rounded-2xl border border-hair bg-canvas/60"
            >
              <div className="flex items-baseline justify-between px-3 pb-1 pt-2.5">
                <h2 className="text-body font-bold text-ink">{d.label}</h2>
                <span className="text-micro text-muted-ink tnum">
                  {dayItems.length === 0 ? 'مفيش حصص' : countLabel(dayItems.length, SLOT_FORMS)}
                </span>
              </div>

              {dayItems.length === 0 ? (
                <p className="px-3 pb-3 pt-1 text-label text-sub">يوم فاضي، مفيش محاضرات ولا سكاشن.</p>
              ) : (
                <ol className="px-2 pb-1">
                  {dayItems.map((item, i) => (
                    <SlotRow key={item.id} item={item} last={i === dayItems.length - 1} />
                  ))}
                </ol>
              )}
            </motion.section>
          );
        })}
      </div>

      {selectedSection === 0 && (
        <p className="px-1 text-center text-micro text-muted-ink">
          بتشوف كل السكاشن. اختار سكشنك عشان الجدول يبقى بتاعك انت، والتنزيل بيشتغل بعدها.
        </p>
      )}
    </div>
  );
}
