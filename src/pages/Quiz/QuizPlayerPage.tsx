import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Languages,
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
import {
  announcePaperClosed,
  clearPaperDraft,
  readPaperDraft,
  writePaperDraft,
} from '../../lib/paperDraft';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/* لغة الكويز: الإنجليزي هو الأساس (الورقة إنجليزي)، والعربي طبقة اختيارية
   بتظهر لما الطالب يدوس «ترجمة». الاختيار بيفضل محفوظ على الجهاز. */
const LANG_KEY = 'dtu-quiz-lang-v1';

type QuizDraft = { index: number; answers: Record<number, number> };
type Lang = 'en' | 'ar';

function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

export function QuizPlayerPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const quiz = findQuiz(quizId);

  const [lang, setLang] = useState<Lang>(() => quiz?.defaultLang ?? readLang());
  /* بنحفظ الاختيار بس لما الطالب يقلّب بنفسه، عشان كويز عربي ما يغيّرش
     لغة باقي الكويزات من غير ما يطلب. */
  const [langTouched, setLangTouched] = useState(false);
  /* مسودة الورقة: نفس السؤال ونفس الإجابات بعد أي reload. */
  const draftKey = quiz ? `quiz:${quiz.id}` : '';
  const draft = useMemo(() => readPaperDraft<QuizDraft>(draftKey), [draftKey]);
  const [index, setIndex] = useState(draft?.index ?? 0);
  const [answers, setAnswers] = useState<Record<number, number>>(draft?.answers ?? {});
  const [finished, setFinished] = useState(false);

  /* كل إجابة بتتكتب على الجهاز فورًا، والورقة المفتوحة محمية من الريلود. */
  useEffect(() => {
    if (!draftKey || finished) return;
    writePaperDraft(draftKey, { index, answers });
  }, [draftKey, index, answers, finished]);

  useEffect(() => () => announcePaperClosed(), []);

  const [best, setBest] = useState<BestScore | null>(() => (quiz ? getBest(quiz.id) : null));
  const savedRef = useRef(false);

  const ar = lang === 'ar';
  const n = (v: number) => (ar ? v.toLocaleString('ar-EG') : String(v));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [index, finished]);

  useEffect(() => {
    if (!langTouched) return;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* وضع خاص: اللغة تفضل في الذاكرة */
    }
  }, [lang, langTouched]);

  const total = quiz?.questions.length ?? 0;
  const score = useMemo(() => {
    if (!quiz) return 0;
    return quiz.questions.reduce((sum, q, i) => (answers[i] === q.correct ? sum + 1 : sum), 0);
  }, [answers, quiz]);

  const t = ar
    ? {
        back: 'رجوع',
        counter: (i: number) => `سؤال ${n(i)} من ${n(total)}`,
        next: 'السؤال اللي بعده',
        seeScore: 'شوف نتيجتك',
        pick: 'اختار إجابة عشان تشوف التصحيح والشرح',
        correct: 'صح',
        wrong: (letter: string) => `غلط، الصح ${letter}`,
        yourScore: (title: string) => `نتيجتك في ${title}`,
        marks: (got: number, all: number) => `الدرجة ${n(got)} من ${n(all)}`,
        best: (s: number, tt: number, attempts: number) => `أحسن نتيجة ليك: ${n(s)} من ${n(tt)} · ${n(attempts)} محاولة`,
        bestNow: ' · دي أحسن محاولة لحد دلوقتي',
        tryAgain: 'جرّب تاني',
        backToExams: 'رجع للاختبارات',
        notFound: 'الكويز ده مش موجود.',
        langButton: 'English',
        langAria: 'اقفل الترجمة العربية',
      }
    : {
        back: 'Back',
        counter: (i: number) => `Question ${n(i)} of ${n(total)}`,
        next: 'Next question',
        seeScore: 'See your score',
        pick: 'Pick an answer to see the correction and the explanation',
        correct: 'Correct',
        wrong: (letter: string) => `Wrong, the answer is ${letter}`,
        yourScore: (title: string) => `Your score on ${title}`,
        marks: (got: number, all: number) => `${n(got)} of ${n(all)} marks`,
        best: (s: number, tt: number, attempts: number) =>
          `Best so far: ${n(s)} of ${n(tt)} · ${n(attempts)} ${attempts === 1 ? 'attempt' : 'attempts'}`,
        bestNow: ' · this is your best attempt',
        tryAgain: 'Try again',
        backToExams: 'Back to exams',
        notFound: 'That quiz does not exist.',
        langButton: 'ترجمة',
        langAria: 'Show the Arabic translation',
      };

  if (!quiz) {
    return (
      <div className="mx-auto w-full max-w-[560px] py-10 text-center" dir="rtl">
        <p className="text-body font-semibold text-ink">{t.notFound}</p>
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="mt-3 rounded-xl border border-hair bg-card px-3 py-2 text-label font-semibold text-ink"
        >
          {ar ? 'ارجع لقسم الاختبارات' : 'Back to the exams section'}
        </button>
      </div>
    );
  }

  const title = ar ? quiz.title : (quiz.titleEn ?? quiz.title);
  const course = ar ? quiz.course : (quiz.courseEn ?? quiz.course);

  const question = quiz.questions[index];
  const picked = answers[index];
  const answered = picked !== undefined;
  const isRight = answered && picked === question.correct;
  const answeredCount = Object.keys(answers).length;
  const progress = finished ? 100 : Math.round((answeredCount / total) * 100);
  const marksPerQuestion = quiz.marksPerQuestion ?? 0;

  const explanation = ar ? question.explanation : (question.explanationEn ?? question.explanation);

  const finish = () => {
    if (!savedRef.current) {
      savedRef.current = true;
      setBest(saveAttempt(quiz.id, score, total));
    }
    clearPaperDraft(draftKey);
    setFinished(true);
  };

  const restart = () => {
    savedRef.current = false;
    clearPaperDraft(draftKey);
    setAnswers({});
    setIndex(0);
    setFinished(false);
  };

  const verdict = () => {
    const pct = Math.round((score / total) * 100);
    if (ar) {
      if (pct === 100) return 'كامل من غير غلطة. المادة دي بقت في جيبك.';
      if (pct >= 80) return 'مستوى قوي. راجع الأسئلة اللي غلطت فيها بس وخلاص.';
      if (pct >= 50) return 'نص الطريق. افتح الأسئلة اللي غلطت فيها، اقرا الشرح اللي تحت كل واحدة، وبعدين جرّب تاني.';
      return 'محتاج لفة تانية على الأساسيات. اقرا الشرح وجرّب تاني، الأسئلة هي هي.';
    }
    if (pct === 100) return 'Perfect run. Not a single miss.';
    if (pct >= 80) return 'Strong. Just review the ones you missed.';
    if (pct >= 50) return 'Halfway. Open the ones you got wrong, read the explanation under each, then try again.';
    return 'Another pass on the basics. Read the explanations and try again, the questions stay the same.';
  };

  const langButton = (
    <button
      type="button"
      onClick={() => {
        setLangTouched(true);
        setLang(ar ? 'en' : 'ar');
      }}
      aria-label={t.langAria}
      className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-micro font-bold cursor-pointer ${
        ar ? 'border-brand bg-brand-tint text-brand' : 'border-hair bg-card text-sub'
      }`}
    >
      <Languages className="h-3.5 w-3.5" />
      {t.langButton}
    </button>
  );

  /* ── شاشة النتيجة ─────────────────────────────────────────────────────── */
  if (finished) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="mx-auto w-full max-w-[560px] pb-10" dir="rtl">
        <div className="rounded-2xl border border-hair bg-card p-5 text-center">
          <div className="mb-2 flex justify-end">{langButton}</div>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-tint text-brand">
            <Trophy className="h-6 w-6" />
          </span>
          <p dir={ar ? 'rtl' : 'ltr'} className="mt-3 text-micro font-semibold text-muted-ink">
            {t.yourScore(title)}
          </p>
          <div dir="ltr" className="mt-1 flex items-baseline justify-center gap-1.5">
            <span className="text-display font-bold leading-none text-ink tnum">{n(score)}</span>
            <span className="text-title font-semibold text-muted-ink">/</span>
            <span className="text-title font-semibold text-muted-ink tnum">{n(total)}</span>
          </div>
          <div dir="ltr" className="mt-1 flex items-baseline justify-center text-title font-semibold text-brand">
            <span className="tnum">{n(pct)}</span>
            <span>{ar ? '٪' : '%'}</span>
          </div>

          {marksPerQuestion ? (
            <p dir="ltr" className="mt-1 text-micro font-semibold text-muted-ink tnum">
              {t.marks(score * marksPerQuestion, total * marksPerQuestion)}
            </p>
          ) : null}

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <p dir={ar ? 'rtl' : 'ltr'} className="mt-3 text-label leading-relaxed text-sub">
            {verdict()}
          </p>

          <div className="mt-3 flex items-center justify-center gap-1.5">
            {quiz.questions.map((q, i) => {
              const right = answers[i] === q.correct;
              return (
                <span
                  key={q.id}
                  title={ar ? `سؤال ${n(i + 1)}` : `Question ${n(i + 1)}`}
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
            <p
              dir={ar ? 'rtl' : 'ltr'}
              className="mt-3 rounded-xl border border-hair bg-canvas px-3 py-2 text-micro text-muted-ink"
            >
              <span className="font-bold text-ink tnum">
                {t.best(best.score, best.total, best.attempts)}
              </span>
              {best.score === score && best.attempts > 1 ? t.bestNow : ''}
            </p>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={restart}
              dir={ar ? 'rtl' : 'ltr'}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              {t.tryAgain}
            </button>
            <button
              type="button"
              onClick={() => navigate('/exams')}
              dir={ar ? 'rtl' : 'ltr'}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-hair bg-card text-label font-semibold text-ink cursor-pointer"
            >
              <ArrowRight className={`h-4 w-4 ${ar ? '' : 'rotate-180'}`} />
              {t.backToExams}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── شاشة السؤال ──────────────────────────────────────────────────────── */
  return (
    <div data-exam-player className="mx-auto w-full max-w-[620px] pb-36 md:pb-10" dir="rtl">
      <div className="mb-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-hair bg-card text-sub cursor-pointer"
          aria-label={t.back}
        >
          <ArrowRight className={`h-4 w-4 ${ar ? '' : 'rotate-180'}`} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-label font-bold text-ink">{title}</p>
          <p className="truncate text-micro text-muted-ink">{course}</p>
        </div>
        {langButton}
      </div>

      <div className="mb-3 flex items-center gap-2">
        <span className="shrink-0 rounded-lg border border-brand-hair bg-brand-tint px-2 py-1 text-micro font-bold text-brand tnum">
          {t.counter(index + 1)}
        </span>
        <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-track">
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="rounded-2xl border border-hair bg-card p-4"
      >
        {/* السؤال بالإنجليزي وبالخط العريض دايماً: دي ورقة إنجليزي.
            العربي طبقة تحت، وبيظهر بس لما «ترجمة» تتفتح. */}
        <p dir="ltr" className="text-start text-body font-bold leading-relaxed text-ink">
          {question.promptEn}
        </p>
        {ar && (
          <p className="mt-1.5 text-body-sm leading-relaxed text-muted-ink">{question.prompt}</p>
        )}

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
            <div className="flex items-center gap-1.5" dir={ar ? 'rtl' : 'ltr'}>
              {isRight ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <p
                className={`text-label font-bold ${
                  isRight ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                {isRight ? t.correct : t.wrong(LETTERS[question.correct])}
              </p>
            </div>
            <div className="mt-2 flex items-start gap-1.5" dir={ar ? 'rtl' : 'ltr'}>
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              <p className="text-start text-body-sm leading-relaxed text-sub">{explanation}</p>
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
              {t.next}
              <ArrowRight className={`h-4 w-4 ${ar ? 'rotate-180' : ''}`} />
            </button>
          )}
          {answered && index === total - 1 && (
            <button
              type="button"
              onClick={finish}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer"
            >
              <Trophy className="h-4 w-4" />
              {t.seeScore}
            </button>
          )}
          {!answered && (
            <p className="h-11 flex-1 rounded-xl border border-dashed border-hair bg-canvas px-3 text-center text-micro leading-[2.75rem] text-muted-ink">
              {t.pick}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
