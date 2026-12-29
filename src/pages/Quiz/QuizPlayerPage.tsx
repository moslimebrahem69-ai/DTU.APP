import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { findQuiz } from '../../data/quizzes';
import { QuizVisualFigure } from '../../components/Quiz/QuizVisual';
import { MathExpr } from '../../components/Quiz/MathExpr';
import { getBest, saveAttempt, type BestScore } from '../../lib/quizProgress';

const ar = (n: number) => n.toLocaleString('ar-EG');
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function QuizPlayerPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const quiz = findQuiz(quizId);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState<BestScore | null>(() => (quiz ? getBest(quiz.id) : null));
  const savedRef = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [index, finished]);

  const total = quiz?.questions.length ?? 0;
  const score = useMemo(() => {
    if (!quiz) return 0;
    return quiz.questions.reduce((sum, q, i) => (answers[i] === q.correct ? sum + 1 : sum), 0);
  }, [answers, quiz]);

  if (!quiz) {
    return (
      <div className="mx-auto w-full max-w-[560px] py-10 text-center" dir="rtl">
        <p className="text-body font-semibold text-ink">الكويز ده مش موجود.</p>
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="mt-3 rounded-xl border border-hair bg-card px-3 py-2 text-label font-semibold text-ink"
        >
          ارجع لقسم الاختبارات
        </button>
      </div>
    );
  }

  const question = quiz.questions[index];
  const picked = answers[index];
  const answered = picked !== undefined;
  const isRight = answered && picked === question.correct;
  const answeredCount = Object.keys(answers).length;
  const progress = finished ? 100 : Math.round((answeredCount / total) * 100);

  const finish = () => {
    if (!savedRef.current) {
      savedRef.current = true;
      setBest(saveAttempt(quiz.id, score, total));
    }
    setFinished(true);
  };

  const restart = () => {
    savedRef.current = false;
    setAnswers({});
    setIndex(0);
    setFinished(false);
  };

  const verdict = () => {
    const pct = Math.round((score / total) * 100);
    if (pct === 100) return 'كامل من غير غلطة. المادة دي بقت في جيبك.';
    if (pct >= 80) return 'مستوى قوي. راجع الأسئلة اللي غلطت فيها بس وخلاص.';
    if (pct >= 50) return 'نص الطريق. افتح الأسئلة اللي غلطت فيها، اقرا الشرح اللي تحت كل واحدة، وبعدين جرّب تاني.';
    return 'محتاج لفة تانية على الأساسيات. اقرا ورقة التلخيص وجرّب تاني، الأسئلة هي هي.';
  };

  /* ── شاشة النتيجة ─────────────────────────────────────────────────────── */
  if (finished) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="mx-auto w-full max-w-[560px] pb-10" dir="rtl">
        <div className="rounded-2xl border border-hair bg-card p-5 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-tint text-brand">
            <Trophy className="h-6 w-6" />
          </span>
          <p className="mt-3 text-micro font-semibold text-muted-ink">نتيجتك في {quiz.title}</p>
          <div dir="ltr" className="mt-1 flex items-baseline justify-center gap-1.5">
            <span className="text-display font-bold leading-none text-ink tnum">{ar(score)}</span>
            <span className="text-title font-semibold text-muted-ink">/</span>
            <span className="text-title font-semibold text-muted-ink tnum">{ar(total)}</span>
          </div>
          <div dir="ltr" className="mt-1 flex items-baseline justify-center text-title font-semibold text-brand">
            <span className="tnum">{ar(pct)}</span>
            <span>٪</span>
          </div>

          {quiz.marksPerQuestion ? (
            <p className="mt-1 text-micro font-semibold text-muted-ink tnum">
              الدرجة {ar(score * quiz.marksPerQuestion)} من {ar(total * quiz.marksPerQuestion)}
            </p>
          ) : null}

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <p className="mt-3 text-label leading-relaxed text-sub">{verdict()}</p>

          <div className="mt-3 flex items-center justify-center gap-1.5">
            {quiz.questions.map((q, i) => {
              const right = answers[i] === q.correct;
              return (
                <span
                  key={q.id}
                  title={`سؤال ${ar(i + 1)}`}
                  className={`grid h-6 w-6 place-items-center rounded-lg border text-[10px] font-bold ${
                    right
                      ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {right ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                </span>
              );
            })}
          </div>

          {best && (
            <p className="mt-3 rounded-xl border border-hair bg-canvas px-3 py-2 text-micro text-muted-ink">
              أحسن نتيجة ليك:{' '}
              <span className="font-bold text-ink tnum">
                {ar(best.score)} من {ar(best.total)}
              </span>
              {' · '}
              {ar(best.attempts)} محاولة
              {best.score === score && best.attempts > 1 ? ' · دي أحسن محاولة لحد دلوقتي' : ''}
            </p>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={restart}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              جرّب تاني
            </button>
            <button
              type="button"
              onClick={() => navigate('/exams')}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-hair bg-card text-label font-semibold text-ink cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              رجع للاختبارات
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── شاشة السؤال ──────────────────────────────────────────────────────── */
  return (
    <div className="mx-auto w-full max-w-[620px] pb-36 md:pb-10" dir="rtl">
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-hair bg-card text-sub cursor-pointer"
          aria-label="رجوع"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-label font-bold text-ink">{quiz.title}</p>
          <p className="text-micro text-muted-ink">{quiz.course}</p>
        </div>
        <span className="shrink-0 rounded-lg border border-brand-hair bg-brand-tint px-2 py-1 text-micro font-bold text-brand tnum">
          سؤال {ar(index + 1)} من {ar(total)}
        </span>
      </div>

      <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-track">
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="rounded-2xl border border-hair bg-card p-4"
      >
        <p className="text-body font-bold leading-relaxed text-ink">{question.prompt}</p>
        <p dir="ltr" className="mt-1 text-start text-micro leading-relaxed text-muted-ink">
          {question.promptEn}
        </p>

        {question.visual && <QuizVisualFigure kind={question.visual} />}

        <div className="mt-3 space-y-1.5">
          {question.options.map((option, i) => {
            const isPicked = picked === i;
            const isCorrectOption = i === question.correct;
            const reveal = answered && isCorrectOption;
            const wrongPick = answered && isPicked && !isCorrectOption;

            return (
              <button
                key={i}
                type="button"
                disabled={answered}
                onClick={() => setAnswers((prev) => ({ ...prev, [index]: i }))}
                aria-pressed={isPicked}
                className={`tap-44 flex w-full items-center gap-2 rounded-xl border px-2.5 py-2.5 text-start transition-colors ${
                  reveal
                    ? 'border-emerald-500/50 bg-emerald-500/12'
                    : wrongPick
                      ? 'border-rose-500/50 bg-rose-500/12'
                      : isPicked
                        ? 'border-brand bg-brand-tint'
                        : 'border-hair bg-canvas'
                } ${answered ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border text-[10px] font-bold ${
                    reveal
                      ? 'border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                      : wrongPick
                        ? 'border-rose-500/50 text-rose-700 dark:text-rose-300'
                        : 'border-hair text-muted-ink'
                  }`}
                >
                  {reveal ? <Check className="h-3.5 w-3.5" /> : wrongPick ? <X className="h-3.5 w-3.5" /> : LETTERS[i]}
                </span>
                <span className="min-w-0 flex-1">
                  {question.mathOptions ? (
                    <span className="flex justify-start">
                      <MathExpr node={question.mathOptions[i]} label={`الاختيار ${LETTERS[i]}`} />
                    </span>
                  ) : (
                    <span dir="ltr" className="block text-start text-body-sm leading-relaxed text-ink">
                      {option}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={`mt-3 rounded-xl border p-3 ${
              isRight ? 'border-emerald-500/40 bg-emerald-500/8' : 'border-rose-500/40 bg-rose-500/8'
            }`}
          >
            <div className="flex items-center gap-1.5">
              {isRight ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <p className={`text-label font-bold ${isRight ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                {isRight ? 'صح' : `غلط — الصح ${LETTERS[question.correct]}`}
              </p>
            </div>
            <div className="mt-2 flex items-start gap-1.5">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              <p className="text-body-sm leading-relaxed text-sub">{question.explanation}</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* شريط التالي: ثابت تحت عشان الإبهام يوصله */}
      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-hair bg-card px-4 py-2.5 md:static md:mt-3 md:border-0 md:bg-transparent md:p-0">
        <div className="mx-auto flex w-full max-w-[620px] items-center gap-2">
          {answered && index < total - 1 && (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(i + 1, total - 1))}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer"
            >
              السؤال اللي بعده
              <ArrowRight className="h-4 w-4 rotate-180" />
            </button>
          )}
          {answered && index === total - 1 && (
            <button
              type="button"
              onClick={finish}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer"
            >
              <Trophy className="h-4 w-4" />
              شوف نتيجتك
            </button>
          )}
          {!answered && (
            <p className="h-11 flex-1 rounded-xl border border-dashed border-hair bg-canvas px-3 text-center text-micro leading-[2.75rem] text-muted-ink">
              اختار إجابة عشان تشوف التصحيح والشرح
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
