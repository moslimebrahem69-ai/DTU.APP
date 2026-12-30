import { useMemo } from 'react';
import { CalendarDays, CheckCircle2, Clock3, Info } from 'lucide-react';
import {
  examDate,
  officialScheduleFor,
  type OfficialExam,
  type OfficialSchedule,
} from '../../data/officialExamSchedule';

const ar = (n: number) => n.toLocaleString('ar-EG');

type Status = 'past' | 'today' | 'next' | 'upcoming';

interface Row {
  exam: OfficialExam;
  day: Date;
  status: Status;
  daysLeft: number;
}

const WEEKDAY = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' });
const DAY_MONTH = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' });

function buildRows(schedule: OfficialSchedule, now: Date): Row[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const exams = schedule.exams
    .map((exam) => {
      const day = examDate(exam.date);
      return { exam, day };
    })
    .sort((a, b) => a.day.getTime() - b.day.getTime());

  /* الامتحان بيتقفل بعد آخر الفترة (٣:٠٠ م) مش بعد نص الليل */
  const endOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 15, 0).getTime();

  const firstOpen = exams.findIndex(({ day }) => endOf(day) >= now.getTime());

  return exams.map(({ exam, day }, index) => {
    const daysLeft = Math.round((day.getTime() - today.getTime()) / 86400000);
    const status: Status =
      endOf(day) < now.getTime()
        ? 'past'
        : index === firstOpen
          ? 'next'
          : daysLeft === 0
            ? 'today'
            : 'upcoming';
    return { exam, day, status, daysLeft };
  });
}

function badgeText(row: Row): string {
  if (row.status === 'past') return 'خلص';
  if (row.status === 'next') {
    if (row.daysLeft === 0) return 'النهاردة';
    if (row.daysLeft === 1) return 'بكرة';
    return `فاضل ${ar(row.daysLeft)} أيام`;
  }
  if (row.daysLeft === 0) return 'النهاردة';
  if (row.daysLeft === 1) return 'بكرة';
  return `فاضل ${ar(row.daysLeft)} أيام`;
}

/* جدول امتحانات نهاية الترم الرسمي — بيتعرض لوحده لكل طالب في القسم ده،
   مرتب بالتاريخ، والامتحان الجاي متحدد بعلامة. مفيش إدخال يدوي هنا:
   الإدخال اليدوي بتاع الطالب في الرئيسية شغال زي ما هو. */
export function OfficialExamSchedule({
  yearId,
  deptId,
}: {
  yearId: string | null | undefined;
  deptId: string | null | undefined;
}) {
  const schedule = officialScheduleFor(yearId, deptId);
  const rows = useMemo(() => (schedule ? buildRows(schedule, new Date()) : []), [schedule]);

  if (!schedule) return null;

  return (
    <section className="mb-4" aria-label="جدول امتحانات نهاية الترم">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <CalendarDays className="h-4 w-4 shrink-0 text-brand" />
          <h2 className="truncate text-title font-bold text-ink">جدول امتحانات نهاية الترم</h2>
        </div>
        <span className="shrink-0 rounded-md border border-brand-hair bg-brand-tint px-1.5 py-0.5 text-[10px] font-semibold text-brand">
          رسمي
        </span>
      </div>

      <p className="mb-2 text-micro leading-relaxed text-muted-ink">
        {schedule.term} {schedule.year} · الفرقة الثانية ميكاترونكس · كل الامتحانات في نفس الفترة
      </p>

      <ol className="divide-y divide-hair overflow-hidden rounded-2xl border border-hair bg-card">
        {rows.map((row) => {
          const isNext = row.status === 'next';
          return (
            <li
              key={row.exam.id}
              className={`flex items-center gap-2.5 px-3 py-2.5 ${
                isNext ? 'bg-brand-tint/50' : row.status === 'past' ? 'opacity-60' : ''
              }`}
            >
              <div
                className={`grid h-11 w-14 shrink-0 place-items-center rounded-xl border text-center ${
                  isNext ? 'border-brand/40 bg-card text-brand' : 'border-hair bg-canvas text-muted-ink'
                }`}
              >
                <span className="text-[9px] font-semibold leading-none">{WEEKDAY.format(row.day)}</span>
                <span className="mt-0.5 text-[11px] font-bold leading-none tnum">
                  {DAY_MONTH.format(row.day)}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-body-sm font-bold leading-snug text-ink">{row.exam.subject}</p>
                <p className="mt-0.5 truncate text-[10px] text-muted-ink" dir="ltr">
                  {row.exam.subjectEn}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-ink tnum">
                  <Clock3 className="h-3 w-3 shrink-0" />
                  {schedule.window.start} — {schedule.window.end} · ساعتين
                </p>
              </div>

              <span
                className={`shrink-0 whitespace-nowrap rounded-lg px-2 py-1 text-[10px] font-semibold ${
                  row.status === 'past'
                    ? 'border border-hair bg-canvas text-muted-ink'
                    : isNext
                      ? 'bg-brand text-brand-ink'
                      : 'border border-hair bg-canvas text-ink'
                }`}
              >
                {row.status === 'past' ? (
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    {badgeText(row)}
                  </span>
                ) : (
                  badgeText(row)
                )}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="mt-2 flex items-start gap-1.5 rounded-xl border border-hair bg-canvas px-3 py-2 text-micro leading-relaxed text-muted-ink">
        <Info className="mt-0.5 h-3 w-3 shrink-0" />
        المواعيد من ورقة الكلية، ومدة الامتحان ساعتين. القاعات بتتعلن في الكلية.
      </p>
    </section>
  );
}
