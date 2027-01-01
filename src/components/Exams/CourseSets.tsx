import { useNavigate } from 'react-router-dom';
import { ChevronLeft, FileText, ListChecks, ClipboardCheck, NotebookPen, GraduationCap, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { groupedSetsForCourse, reviewFilesForCourse, KIND_LABEL, type CourseSet, type SetKind } from '../../lib/examSets';
import type { Course } from '../../data/collegeData';

/* ── كارت المادة في قسم الاختبارات ────────────────────────────────────────
   جوه المادة، السيتات بترتيب واحد ثابت: كويزات، ميد، تدريبات المحاضرات،
   فاينل. كل سيت إلكتروني وبيتصحح لوحده، والضغط عليه بيفتحه على طول. */

const KIND_ICON: Record<SetKind, LucideIcon> = {
  quiz: ListChecks,
  midterm: ClipboardCheck,
  lecture: NotebookPen,
  final: GraduationCap,
};

export function CourseSets({ course }: { course: Course }) {
  const navigate = useNavigate();
  const groups = groupedSetsForCourse(course.id);
  const reviews = reviewFilesForCourse(course.id);
  const total = groups.reduce((n, g) => n + g.sets.length, 0);

  const open = (set: CourseSet) => {
    if (set.route) navigate(set.route);
    else if (set.url) window.open(set.url, '_blank', 'noopener');
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-hair bg-card">
      <div className="flex items-baseline justify-between gap-2 border-b border-hair px-3.5 py-2.5">
        <h3 className="min-w-0 truncate text-body font-bold text-ink">{course.name}</h3>
        <span className="shrink-0 text-micro font-semibold text-muted-ink tnum">
          {total > 0 ? `${total.toLocaleString('ar-EG')} اختبار` : 'مفيش اختبارات'}
        </span>
      </div>

      {groups.map((group) => {
        const Icon = KIND_ICON[group.kind];
        return (
          <div key={group.kind} className="border-b border-hair/70 px-3.5 py-2.5 last:border-b-0">
            <div className="mb-1 flex items-center gap-1.5">
              <Icon className="h-3.5 w-3.5 text-brand" />
              <span className="text-micro font-bold text-brand">{KIND_LABEL[group.kind]}</span>
              <span className="text-[10px] font-semibold text-muted-ink tnum">
                {group.sets.length.toLocaleString('ar-EG')}
              </span>
            </div>
            <div className="space-y-1">
              {group.sets.map((set) => (
                <button
                  key={set.id}
                  type="button"
                  onClick={() => open(set)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-1 py-2 text-start transition-colors hover:bg-brand-tint/60 cursor-pointer"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-sm font-semibold text-ink">{set.title}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      {set.chips.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-hair bg-canvas px-2 py-0.5 text-[10px] font-semibold text-muted-ink tnum"
                        >
                          {chip}
                        </span>
                      ))}
                      {set.url ? null : set.best ? (
                        <span className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 tnum">
                          <Trophy className="h-2.5 w-2.5" />
                          أحسن نتيجة {set.best}
                        </span>
                      ) : (
                        <span className="rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-[10px] font-bold text-brand">
                          لسه ما جربتهوش
                        </span>
                      )}
                    </span>
                  </span>
                  <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-muted-ink/60" />
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {total === 0 && (
        <p className="px-3.5 py-3 text-micro leading-relaxed text-muted-ink">
          مفيش اختبارات إلكترونية للمادة دي لسه.
        </p>
      )}

      {reviews.length > 0 && (
        <div className="border-t border-hair px-3.5 py-2.5">
          <div className="mb-1 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-muted-ink" />
            <span className="text-micro font-bold text-muted-ink">ملفات مراجعة</span>
          </div>
          {reviews.map((file) => (
            <button
              key={file.id}
              type="button"
              onClick={() => window.open(file.url, '_blank', 'noopener')}
              className="flex w-full items-center gap-2 rounded-xl px-1 py-1.5 text-start cursor-pointer"
            >
              <span className="min-w-0 flex-1 truncate text-body-sm text-sub">{file.title}</span>
              <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-muted-ink/60" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
