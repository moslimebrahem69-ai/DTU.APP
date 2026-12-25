import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, ChevronLeft, Clock, MapPin } from 'lucide-react';
import { SCHEDULE_DATA, PERIODS, DAYS_MAP } from '../../data/scheduleData';
import { slotKind, placeAddsInfo, type SlotKind } from '../../data/slotKind';
import { readUserExams, daysLeft } from './ExamCountdown';
import { useStudentProfile } from '../../contexts/StudentProfileContext';

const DAY_INDEX: Record<string, number> = { Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4 };

function to24(hhmm: string): { h: number; m: number } {
  const [rawH, rawM] = hhmm.split(':').map(Number);
  // الجدول مكتوب 12 ساعة: 09–12 قبل الضهر، و01–06 بعده. من غير التحويل ده 02:00 بتتحسب 2 الصبح وبتتسحب لفوق.
  const h = rawH >= 13 ? rawH : rawH <= 6 ? rawH + 12 : rawH;
  return { h: h || 0, m: rawM || 0 };
}

function timeLabel(hhmm: string): string {
  const { h, m } = to24(hhmm);
  const suffix = h < 12 ? 'ص' : 'م';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

interface DayGroup {
  label: string;
  dateLabel: string;
  items: Array<{ id: string; time: string; course: string; kind: SlotKind; place: string }>;
}

/** جدول الطالب الحقيقي: أقرب ٣ أيام فيها محاضرات أو سكاشن لسكشنه. */
function nextDays(section: number, now = new Date()): DayGroup[] {
  const groups: DayGroup[] = [];
  const nowMin = now.getHours() * 60 + now.getMinutes();

  for (let offset = 0; offset <= 9 && groups.length < 3; offset++) {
    const date = new Date(now);
    date.setDate(now.getDate() + offset);
    const idx = date.getDay();
    const day = Object.keys(DAY_INDEX).find((d) => DAY_INDEX[d] === idx);
    if (!day) continue;

    const items = SCHEDULE_DATA
      .filter((item) => item.day === day && (item.type === 'lecture' || !item.sections || item.sections.includes(section)))
      .map((item) => {
        const period = PERIODS.find((p) => p.period === item.periods[0]);
        const begin = period ? to24(period.time.split(' - ')[0]) : { h: 9, m: 0 };
        return { item, start: begin.h * 60 + begin.m, period };
      })
      .filter((entry) => !(offset === 0 && entry.start <= nowMin))
      .sort((a, b) => a.start - b.start)
      .slice(0, 3);

    if (items.length === 0) continue;

    groups.push({
      label: offset === 0 ? 'النهاردة' : offset === 1 ? 'بكرة' : DAYS_MAP.find((d) => d.key === day)?.label || day,
      dateLabel: new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(date),
      items: items.map(({ item, period }) => ({
        id: item.id,
        time: period ? timeLabel(period.time.split(' - ')[0]) : '',
        course: item.course,
        kind: slotKind(item),
        place: placeAddsInfo(item) ? item.location || '' : '',
      })),
    });
  }

  return groups;
}

/**
 * ذيل الرئيسية: بيتعرض بس لما الصفحة تخلص قبل آخر الشاشة، وبيملاها
 * بجدول الطالب الحقيقي (أو أقرب امتحاناته لو مفيش محاضرات).
 * مفيش داتا وهمية: لو مفيش حاجة حقيقية تتقال، المكوّن مش بيظهر خالص.
 */
export function WeekAhead({
  compact = false,
  mini = false,
  room = 0,
}: {
  compact?: boolean;
  mini?: boolean;
  /** المساحة الفاضية اللي اتقاست، عشان السطر المضغوط يملأها بالظبط */
  room?: number;
}) {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const section = Number(profile?.section ?? 0);

  const allDays = useMemo(() => (section > 0 ? nextDays(section) : []), [section]);
  // عدد الأيام بيتبع المساحة الحقيقية: مساحة أكبر = أيام أكتر، مش كارت فاضي متمدّد.
  const dayLimit = compact ? 1 : room >= 300 ? 3 : room >= 200 ? 2 : 1;
  const days = useMemo(
    () =>
      compact
        ? allDays.slice(0, 1).map((d) => ({ ...d, items: d.items.slice(0, 2) }))
        : allDays.slice(0, dayLimit),
    [allDays, compact, dayLimit],
  );
  const exams = useMemo(
    () =>
      readUserExams()
        .map((e) => ({ ...e, n: daysLeft(e.date) }))
        .filter((e) => e.n >= 0)
        .sort((a, b) => a.n - b.n)
        .slice(0, 2),
    [],
  );

  if (days.length === 0 && exams.length === 0) return null;

  // أصغر نسخة: سطر واحد بيملأ أي فراغ بين ٢٨ و٩٦ بكسل، فمفيش أرضية فاضية تحت آخر حاجة
  if (mini) {
    const firstDay = allDays[0];
    const firstItem = firstDay?.items[0];
    const firstExam = exams[0];
    const target = firstDay ? '/schedule' : '/exams';
    return (
      <section
        className="flex flex-col justify-center rounded-2xl border border-hair bg-card px-3"
        style={{ minHeight: Math.max(36, Math.min(room - 34, 120)) }}
      >
        <button
          type="button"
          onClick={() => navigate(target)}
          className="flex w-full items-center gap-2 py-1 text-start cursor-pointer"
        >
          <CalendarClock className="h-3.5 w-3.5 shrink-0 text-brand" />
          <span className="shrink-0 text-label font-semibold text-ink">
            {firstDay ? firstDay.label : 'أقرب امتحان'}
          </span>
          {firstItem ? (
            <>
              <span className="tnum shrink-0 text-micro text-muted-ink">{firstItem.time}</span>
              <span className="min-w-0 flex-1 truncate text-label font-semibold text-sub">{firstItem.course}</span>
            </>
          ) : (
            <span className="min-w-0 flex-1 truncate text-label font-semibold text-sub">{firstExam?.name}</span>
          )}
          <ChevronLeft className="h-3 w-3 shrink-0 text-muted-ink" />
        </button>
      </section>
    );
  }

  return (
    <section
      className="flex flex-col justify-center rounded-2xl border border-hair bg-card p-3"
      style={compact && room > 0 ? { minHeight: Math.max(56, room - 34) } : undefined}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-label font-semibold text-ink">
          <CalendarClock className="h-3.5 w-3.5 text-brand" />
          {days.length > 0 ? 'الأيام الجاية' : 'أقرب امتحاناتك'}
        </span>
        <button
          type="button"
          onClick={() => navigate(days.length > 0 ? '/schedule' : '/exams')}
          className="flex items-center gap-0.5 text-micro font-semibold text-brand cursor-pointer"
        >
          {days.length > 0 ? 'الجدول كامل' : 'كل الامتحانات'}
          <ChevronLeft className="h-3 w-3" />
        </button>
      </div>

      {days.length > 0 ? (
        <div className={`mt-2 space-y-2 ${compact ? 'flex-1' : ''}`}>
          {days.map((day) => (
            <div key={day.label + day.dateLabel}>
              <div className="flex items-baseline gap-1.5">
                <span className="text-body-sm font-bold text-ink">{day.label}</span>
                <span className="text-micro text-muted-ink">{day.dateLabel}</span>
              </div>
              <div className="mt-1 space-y-1">
                {day.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-2 text-label text-sub">
                    <span className="tnum w-[4.5rem] shrink-0 text-muted-ink">{item.time}</span>
                    <span className="min-w-0 flex-1 truncate font-semibold text-ink">{item.course}</span>
                    <span
                      className={`shrink-0 rounded-md border px-1.5 py-px text-micro font-semibold ${item.kind.tone}`}
                    >
                      {item.kind.label}
                    </span>
                    {item.place && (
                      <span className="hidden min-w-0 items-center gap-0.5 text-micro text-muted-ink sm:flex">
                        <MapPin className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{item.place}</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-2 space-y-1.5">
          {exams.map((exam) => (
            <button
              key={exam.id}
              type="button"
              onClick={() => navigate('/exams')}
              className="flex w-full items-center gap-2 rounded-xl border border-hair bg-canvas px-2.5 py-2 text-start cursor-pointer"
            >
              <span className="tnum grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-body font-bold text-brand">
                {exam.n}
              </span>
              <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-ink">{exam.name}</span>
              <span className="inline-flex shrink-0 items-center gap-0.5 text-micro text-muted-ink">
                <Clock className="h-2.5 w-2.5" />
                {exam.n === 0 ? 'النهاردة' : exam.n === 1 ? 'بكرة' : `${exam.n} يوم`}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
