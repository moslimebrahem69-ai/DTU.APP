import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronLeft, FileText, ListChecks, ClipboardCheck, NotebookPen, GraduationCap, Trophy, BookOpenCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { groupedSetsForCourse, reviewFilesForCourse, KIND_LABEL, KIND_ORDER, type CourseSet, type SetKind } from '../../lib/examSets';
import type { Course } from '../../data/collegeData';

/* ── كارت المادة في قسم الاختبارات ────────────────────────────────────────
   سطر واحد قصير لكل مادة، بيتفتح باللمس وبيقفل تاني. الصفحة تبقى ليستة
   مواد مش كل الاختبارات مفرودة مرة واحدة، والمادة بتفتح مكانها بالظبط.
   جوه المادة السيتات بترتيب واحد: كويزات، ميد، تدريبات المحاضرات، فاينل. */

const KIND_ICON: Record<SetKind, LucideIcon> = {
  quiz: ListChecks,
  midterm: ClipboardCheck,
  lecture: NotebookPen,
  final: GraduationCap,
  bank: BookOpenCheck,
};

export function CourseSets({ course, extra = [] }: { course: Course; extra?: CourseSet[] }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  /* كل اللي المادة بتفتحه في مكان واحد: سيتات الكود، واختبارات لوحة
     الإدارة، وبنك أسئلة الماتريال. العدد اللي على السطر هو عدد الصفوف
     اللي بتفتح، مش عدد سيتات الكود بس. */
  const merged = KIND_ORDER.map((kind) => ({
    kind,
    label: KIND_LABEL[kind],
    sets: [...(groupedSetsForCourse(course.id).find((g) => g.kind === kind)?.sets ?? []),
           ...extra.filter((set) => set.kind === kind)],
  })).filter((group) => group.sets.length > 0);
  const reviews = reviewFilesForCourse(course.id);
  const total = merged.reduce((n, g) => n + g.sets.length, 0);

  /* «لسه ما جربتهوش» بتتكتب للسيتات اللي بنسجل محاولاتها فعلاً. اختبار
     لوحة الإدارة وبنك الأسئلة بيفتحوا ويشتغلوا، بس محاولاتهم مش متسجلة عندنا،
     فما ندّعيش إنه ما جربهوش. */
  const tracksAttempts = (set: CourseSet) =>
    !!set.route && (set.route.startsWith('/exams/quiz/') || set.route.startsWith('/exams/mock/'));

  const go = (set: CourseSet) => {
    if (set.route) navigate(set.route);
    else if (set.url) window.open(set.url, '_blank', 'noopener');
  };

  return (
    <section className="overflow-hidden rounded-xl border border-hair bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-start cursor-pointer"
      >
        <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-ink">{course.name}</span>
        <span className="shrink-0 text-[11px] font-semibold text-muted-ink tnum">
          {total > 0 ? `${total.toLocaleString('ar-EG')} اختبار` : 'لسه'}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-ink/70 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="border-t border-hair/70">
          {merged.map((group) => {
            const Icon = KIND_ICON[group.kind];
            return (
              <div key={group.kind} className="border-b border-hair/60 px-3 py-1.5 last:border-b-0">
                <div className="mb-0.5 flex items-center gap-1">
                  <Icon className="h-3 w-3 text-brand" />
                  <span className="text-[11px] font-bold text-brand">{KIND_LABEL[group.kind]}</span>
                  <span className="text-[10px] font-semibold text-muted-ink tnum">
                    {group.sets.length.toLocaleString('ar-EG')}
                  </span>
                </div>
                {group.sets.map((set) => (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() => go(set)}
                    className="flex w-full items-center gap-2 rounded-lg px-0.5 py-1.5 text-start cursor-pointer"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium leading-snug text-ink">{set.title}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1">
                        {set.chips.slice(0, 2).map((chip) => (
                          <span key={chip} className="text-[10px] font-medium text-muted-ink tnum">
                            {chip}
                          </span>
                        ))}
                        {set.url ? null : set.best ? (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 tnum">
                            <Trophy className="h-2.5 w-2.5" />
                            {set.best}
                          </span>
                        ) : tracksAttempts(set) ? (
                          <span className="text-[10px] font-bold text-brand">لسه ما جربتهوش</span>
                        ) : null}
                      </span>
                    </span>
                    <ChevronLeft className="h-3 w-3 shrink-0 text-muted-ink/50" />
                  </button>
                ))}
              </div>
            );
          })}

          {total === 0 && (
            <p className="px-3 py-2 text-[11px] text-muted-ink">مفيش اختبارات إلكترونية للمادة دي لسه.</p>
          )}

          {reviews.length > 0 && (
            <div className="border-t border-hair px-3 py-1.5">
              <div className="mb-0.5 flex items-center gap-1">
                <FileText className="h-3 w-3 text-muted-ink" />
                <span className="text-[11px] font-bold text-muted-ink">ملفات مراجعة</span>
              </div>
              {reviews.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => window.open(file.url, '_blank', 'noopener')}
                  className="flex w-full items-center gap-2 px-0.5 py-1 text-start cursor-pointer"
                >
                  <span className="min-w-0 flex-1 truncate text-[12px] text-sub">{file.title}</span>
                  <ChevronLeft className="h-3 w-3 shrink-0 text-muted-ink/50" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
