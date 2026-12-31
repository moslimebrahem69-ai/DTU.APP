import { useNavigate } from 'react-router-dom';
import { ChevronLeft, FileText, Trophy } from 'lucide-react';
import { MOCKS } from '../../data/mocks';
import { getBest, formatPercent } from '../../lib/quizProgress';

const ar = (n: number) => n.toLocaleString('ar-EG');

/* كارت الامتحان التدريبي الكامل: بيظهر فوق الكويزات في قسم الاختبارات،
   لأن ده اللي الطالب بيدخل عشانه قبل الامتحان. */
export function MockList() {
  const navigate = useNavigate();

  return (
    <section className="mb-4">
      <div className="mb-2 flex items-center gap-1.5">
        <FileText className="h-4 w-4 text-brand" />
        <h2 className="text-title font-bold text-ink">امتحان تدريبي كامل</h2>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {MOCKS.map((mock) => {
          const best = getBest(mock.id);
          const written = mock.questions.reduce((s, q) => s + q.parts.length, 0);
          return (
            <button
              key={mock.id}
              type="button"
              onClick={() => navigate(`/exams/mock/${mock.id}`)}
              className="flex w-full items-center gap-3 rounded-2xl border border-brand/30 bg-card px-3.5 py-3 text-start transition-colors hover:border-brand/60 cursor-pointer"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
                <FileText className="h-4.5 w-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-bold text-ink">{mock.title}</span>
                <span className="mt-0.5 block truncate text-micro text-muted-ink">{mock.subtitle}</span>
                <span className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-hair bg-canvas px-2 py-0.5 text-[10px] font-semibold text-muted-ink tnum">
                    {ar(mock.mcqs.length)} اختيار + {ar(written)} أجزاء مكتوبة
                  </span>
                  <span className="rounded-full border border-hair bg-canvas px-2 py-0.5 text-[10px] font-semibold text-muted-ink tnum">
                    {ar(mock.marks)} درجة · {ar(mock.minutes)} دقيقة
                  </span>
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
