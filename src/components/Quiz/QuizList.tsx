import { useNavigate } from 'react-router-dom';
import { BarChart3, ChevronLeft, ListChecks, Trophy } from 'lucide-react';
import { QUIZZES } from '../../data/quizzes';
import { getBest, formatPercent } from '../../lib/quizProgress';

const ar = (n: number) => n.toLocaleString('ar-EG');

/* كروت الكويزات التفاعلية في قسم الاختبارات: العدد وأحسن نتيجة، والبدء. */
export function QuizList() {
  const navigate = useNavigate();

  return (
    <section className="mb-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <ListChecks className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">كويزات تفاعلية</h2>
        </div>
        <button
          type="button"
          onClick={() => navigate('/exams/progress')}
          className="flex items-center gap-1 rounded-lg border border-hair bg-card px-2 py-1 text-micro font-semibold text-sub cursor-pointer"
        >
          <BarChart3 className="h-3 w-3" />
          لوحة تقدمي
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {QUIZZES.map((quiz) => {
          const best = getBest(quiz.id);
          return (
            <button
              key={quiz.id}
              type="button"
              onClick={() => navigate(`/exams/quiz/${quiz.id}`)}
              className="flex w-full items-center gap-3 rounded-2xl border border-hair bg-card px-3.5 py-3 text-start transition-colors hover:border-brand/40 cursor-pointer"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
                <ListChecks className="h-4.5 w-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-bold text-ink">{quiz.title}</span>
                <span className="mt-0.5 block truncate text-micro text-muted-ink">{quiz.subtitle}</span>
                <span className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-hair bg-canvas px-2 py-0.5 text-[10px] font-semibold text-muted-ink tnum">
                    {ar(quiz.questions.length)} أسئلة
                  </span>
                  {quiz.marksPerQuestion ? (
                    <span className="rounded-full border border-hair bg-canvas px-2 py-0.5 text-[10px] font-semibold text-muted-ink tnum">
                      {ar(quiz.questions.length * quiz.marksPerQuestion)} درجة
                    </span>
                  ) : null}
                  {best ? (
                    <span className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 tnum">
                      <Trophy className="h-2.5 w-2.5" />
                      أحسن نتيجة {ar(best.score)} من {ar(best.total)} · {formatPercent(best.score, best.total)}
                    </span>
                  ) : (
                    <span className="rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-[10px] font-bold text-brand">
                      لسه ما جربتهوش
                    </span>
                  )}
                </span>
              </span>
              <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink/60" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
