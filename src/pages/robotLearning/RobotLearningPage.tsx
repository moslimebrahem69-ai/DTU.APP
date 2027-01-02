import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ExternalLink,
  FileText,
  GraduationCap,
  PlayCircle,
  Users,
} from 'lucide-react';
import { ROBOT_LEARNING } from '../../data/robotLearning';

const n = (v: number) => v.toLocaleString('ar-EG');

/** صفحة الكورس: الأهداف والتقييم، وبعدها المحاضرات بالترتيب، والدروس العملية. */
export function RobotLearningPage() {
  const course = ROBOT_LEARNING;
  const lastLecture = course.lectures[course.lectures.length - 1]?.n ?? course.lectures.length;

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-3 pb-10" dir="rtl">
      <Link
        to="/platforms"
        className="inline-flex items-center gap-1 text-micro font-semibold text-sub hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
        رجوع
      </Link>

      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair bg-brand-tint px-4 py-4">
          <p className="text-micro font-semibold text-brand">كورس كامل · تعلّم الروبوتات</p>
          <h1 dir="ltr" className="mt-1 text-right text-[22px] font-black leading-tight text-ink">
            {course.title}
          </h1>
          <p className="mt-0.5 text-body-sm font-semibold text-sub">{course.subtitle}</p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-body-sm leading-relaxed text-sub">{course.blurb}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-micro font-semibold text-muted-ink">
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5" /> {course.lecturer}
            </span>
            <span className="inline-flex items-center gap-1">
              <PlayCircle className="h-3.5 w-3.5" /> {n(course.lectures.length)} محاضرة
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {n(course.lectures.filter((l) => l.guest).length)} جلسة ضيف
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" /> {n(course.homework.length)} دروس عملية
            </span>
          </div>
        </div>
      </section>

      {/* ── الأهداف: أربعة، كل واحد سطر ─────────────────────────── */}
      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2.5">
          <h2 className="text-label font-semibold text-ink">أهداف الكورس</h2>
        </div>
        <ul className="divide-y divide-hair">
          {course.objectives.map((objective) => (
            <li key={objective} className="flex items-start gap-2.5 px-3.5 py-2.5">
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-tint text-brand">
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </span>
              <span className="text-body-sm leading-relaxed text-sub">{objective}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ── شكل الجلسة: تلات سطور بالترتيب ──────────────────────── */}
      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2.5">
          <h2 className="text-label font-semibold text-ink">شكل الجلسة</h2>
        </div>
        <ol className="divide-y divide-hair">
          {course.format.map((line, index) => (
            <li key={line} className="flex items-start gap-2.5 px-3.5 py-2.5">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-canvas text-[10px] font-black tabular-nums text-sub">
                {n(index + 1)}
              </span>
              <span className="text-body-sm leading-relaxed text-sub">{line}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ── التقييم: نسبة لكل جزء، والشريط بيوضّحها ─────────────── */}
      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2.5">
          <h2 className="text-label font-semibold text-ink">التقييم</h2>
          <p className="mt-0.5 text-micro text-muted-ink">الدرجة موزّعة على تلات حاجات.</p>
        </div>
        <div className="divide-y divide-hair">
          {course.assessment.map((part) => (
            <div key={part.label} className="px-3.5 py-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-body-sm font-semibold text-ink">{part.label}</span>
                <span
                  dir="ltr"
                  className="shrink-0 text-body-sm font-black tabular-nums text-brand"
                >
                  {n(part.percent)}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas" dir="ltr">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${part.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="flex items-center justify-between border-b border-hair px-3.5 py-2.5">
          <h2 className="text-label font-semibold text-ink">المحاضرات بالترتيب</h2>
          <span className="text-micro text-muted-ink">
            أسبوع {n(1)} – {n(lastLecture)}
          </span>
        </div>

        <div className="divide-y divide-hair">
          {course.lectures.map((lecture) => (
            <Link
              key={lecture.n}
              to={`/course/robot-learning/${lecture.n}`}
              className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-tint text-micro font-black tabular-nums text-brand">
                {n(lecture.n)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-sm font-bold text-ink">{lecture.titleAr}</span>
                <span dir="ltr" className="mt-0.5 block truncate text-right text-micro font-semibold text-muted-ink">
                  {lecture.title}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-semibold text-muted-ink">
                  <span className="tabular-nums">أسبوع {n(lecture.n)}</span>
                  {lecture.slides && (
                    <span className="inline-flex items-center gap-0.5">
                      <FileText className="h-3 w-3" /> سلايدات
                    </span>
                  )}
                  {lecture.papers.length > 0 && <span>أوراق {n(lecture.papers.length)}</span>}
                  {lecture.guest && (
                    <span className="inline-flex items-center gap-0.5 text-brand">
                      <Users className="h-3 w-3" /> {lecture.guest.name}
                    </span>
                  )}
                </span>
              </span>
              <ArrowLeft className="h-4 w-4 shrink-0 text-muted-ink" />
            </Link>
          ))}

          {/* ── أسبوع 12: جلسة ضيف لوحدها، من غير تسجيل منشور ───── */}
          <div className="flex items-center gap-3 px-3.5 py-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-canvas text-micro font-black tabular-nums text-muted-ink">
              {n(course.guestSession.week)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body-sm font-bold text-ink">جلسة ضيف</span>
              <span dir="ltr" className="mt-0.5 block truncate text-right text-micro font-semibold text-muted-ink">
                {course.guestSession.name}
              </span>
              <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-semibold text-muted-ink">
                <span className="tabular-nums">أسبوع {n(course.guestSession.week)}</span>
                <span dir="ltr" className="text-right">
                  {course.guestSession.role}
                </span>
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* ── الدروس العملية: أربعة بالترتيب، وكل واحد بكوده ──────── */}
      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2.5">
          <h2 className="text-label font-semibold text-ink">الدروس العملية</h2>
          <p className="mt-0.5 text-micro leading-relaxed text-muted-ink">{course.tutorialNote}</p>
        </div>
        <div className="divide-y divide-hair">
          {course.homework.map((hw) => (
            <a
              key={hw.n}
              href={hw.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-canvas text-[10px] font-black tabular-nums text-sub">
                {n(hw.n)}
              </span>
              <span className="min-w-0 flex-1">
                <span dir="ltr" className="block truncate text-right text-body-sm font-semibold text-ink">
                  {hw.title}
                </span>
                <span className="mt-0.5 block text-[10px] font-semibold tabular-nums text-muted-ink">
                  أسبوع {n(hw.week)}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-tint px-2 py-1 text-[10px] font-bold text-brand">
                الكود
                <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
