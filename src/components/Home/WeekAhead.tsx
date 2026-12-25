import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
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

/** جدول الطالب الحقيقي: أقرب أيام فيها محاضرات أو سكاشن لسكشنه. */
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
 * آخر قسم في الرئيسية: الأيام الجاية، بنفس لغة الصفحة — عنوان على الخلفية
 * وسطور مفصولة بخط شعري، من غير كارت.
 * مفيش داتا وهمية: لو مفيش حاجة حقيقية تتقال، المكوّن مش بيظهر خالص.
 */
export function WeekAhead({ room = 0 }: { room?: number }) {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const section = Number(profile?.section ?? 0);

  const allDays = useMemo(() => (section > 0 ? nextDays(section) : []), [section]);
  // عدد الأيام بيتبع المساحة الحقيقية: مساحة أكبر = أيام أكتر، مش قايمة متمدّدة.
  const days = useMemo(() => allDays.slice(0, room >= 300 ? 3 : 2), [allDays, room]);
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

  return (
    <section>
      <div className="flex items-baseline justify-between gap-2 px-1">
        <h2 className="text-micro font-semibold text-muted-ink">
          {days.length > 0 ? 'الأيام الجاية' : 'أقرب امتحاناتك'}
        </h2>
        <button
          type="button"
          onClick={() => navigate(days.length > 0 ? '/schedule' : '/exams')}
          className="text-micro font-semibold text-brand cursor-pointer"
        >
          {days.length > 0 ? 'الجدول كامل' : 'كل الامتحانات'}
        </button>
      </div>

      {days.length > 0 ? (
        <div className="mt-1 divide-y divide-hair border-y border-hair">
          {days.map((day) => (
            <div key={day.label + day.dateLabel} className="py-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-body-sm font-bold text-ink">{day.label}</span>
                <span className="text-micro text-muted-ink">{day.dateLabel}</span>
              </div>
              <div className="mt-1 space-y-1">
                {day.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate('/schedule')}
                    className="flex w-full items-center gap-2.5 text-start cursor-pointer"
                  >
                    <span dir="ltr" className="tnum w-[3.2rem] shrink-0 text-micro font-medium text-muted-ink">
                      {item.time}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-ink">{item.course}</span>
                    {item.place && (
                      <span className="hidden shrink-0 text-micro text-muted-ink min-[350px]:inline">{item.place}</span>
                    )}
                    <span className={`shrink-0 text-micro font-semibold ${item.kind.ink}`}>{item.kind.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-1 divide-y divide-hair border-y border-hair">
          {exams.map((exam) => (
            <button
              key={exam.id}
              type="button"
              onClick={() => navigate('/exams')}
              className="flex w-full items-center gap-2.5 py-2 text-start cursor-pointer"
            >
              <span className="tnum w-[3.2rem] shrink-0 text-micro font-medium text-muted-ink">
                {exam.n === 0 ? 'النهاردة' : exam.n === 1 ? 'بكرة' : `${exam.n} يوم`}
              </span>
              <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-ink">{exam.name}</span>
              <Clock className="h-3 w-3 shrink-0 text-muted-ink" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
