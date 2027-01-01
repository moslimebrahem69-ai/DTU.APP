import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Languages,
  Lightbulb,
  PenLine,
  RotateCcw,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { findMock } from '../../data/mocks';
import { MeterOutCircuit } from '../../components/Mock/CircuitFigure';
import { getBest, saveAttempt, type BestScore } from '../../lib/quizProgress';
import {
  announcePaperClosed,
  clearPaperDraft,
  readPaperDraft,
  writePaperDraft,
} from '../../lib/paperDraft';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

type MockDraft = {
  stage: 'mcq' | 'written';
  mi: number;
  picks: Record<number, number>;
  pi: number;
  texts: Record<string, string>;
  revealed: Record<string, boolean>;
  selfMarks: Record<string, number>;
};

const LANG_KEY = 'dtu-quiz-lang-v1';
type Lang = 'en' | 'ar';

function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

/* أسماء مكونات الدايرة في نموذج الإجابة، بنفس ترتيب الأرقام */
const CIRCUIT_LABELS = [
  'Tank',
  'Pump + motor',
  'Relief valve',
  '4/3 DCV',
  'One-way flow control',
  'Cylinder',
];

export function MockExamPage() {
  const { mockId } = useParams<{ mockId: string }>();
  const navigate = useNavigate();
  const mock = findMock(mockId);

  const [lang, setLang] = useState<Lang>(readLang);

  /* مسودة الورقة: نفس السؤال ونفس الإجابات بعد أي reload. */
  const draftKey = mock ? `mock:${mock.id}` : '';
  const draft = useMemo(() => readPaperDraft<MockDraft>(draftKey), [draftKey]);
  const [stage, setStage] = useState<'mcq' | 'written' | 'done'>(
    draft?.stage === 'written' ? 'written' : 'mcq',
  );
  const [mi, setMi] = useState(draft?.mi ?? 0);
  const [picks, setPicks] = useState<Record<number, number>>(draft?.picks ?? {});
  const [pi, setPi] = useState(draft?.pi ?? 0);
  const [texts, setTexts] = useState<Record<string, string>>(draft?.texts ?? {});
  const [revealed, setRevealed] = useState<Record<string, boolean>>(draft?.revealed ?? {});
  const [selfMarks, setSelfMarks] = useState<Record<string, number>>(draft?.selfMarks ?? {});
  const [best, setBest] = useState<BestScore | null>(() => (mock ? getBest(mock.id) : null));
  const savedRef = useRef(false);

  /* كل إجابة بتتكتب على الجهاز فورًا: reload في نص الورقة بيرجع لنفس المكان. */
  useEffect(() => {
    if (!draftKey || stage === 'done') return;
    writePaperDraft(draftKey, { stage, mi, picks, pi, texts, revealed, selfMarks });
  }, [draftKey, stage, mi, picks, pi, texts, revealed, selfMarks]);

  useEffect(() => () => announcePaperClosed(), []);

  const ar = lang === 'ar';
  const n = (v: number) => (ar ? v.toLocaleString('ar-EG') : String(v));

  const parts = useMemo(
    () => (mock ? mock.questions.flatMap((q) => q.parts) : []),
    [mock],
  );

  const mcqScore = useMemo(() => {
    if (!mock) return 0;
    return mock.mcqs.reduce((sum, q, i) => (picks[i] === q.correct ? sum + 1 : sum), 0);
  }, [picks, mock]);

  const writtenScore = useMemo(
    () => parts.reduce((sum, p) => sum + (selfMarks[p.id] ?? 0), 0),
    [parts, selfMarks],
  );

  const t = ar
    ? {
        back: 'رجوع',
        mcqCounter: (i: number, total: number) => `سؤال ${n(i)} من ${n(total)}`,
        next: 'السؤال اللي بعده',
        toWritten: 'روح للأسئلة المقالية',
        pick: 'اختار إجابة عشان تشوف التصحيح والشرح',
        correct: 'صح',
        wrong: (letter: string) => `غلط، الصح ${letter}`,
        partCounter: (i: number, total: number) => `جزء ${n(i)} من ${n(total)}`,
        writeHere: 'اكتب إجابتك هنا…',
        reveal: 'ورّيني نموذج الإجابة',
        revealLocked: 'اكتب إجابتك الأول، وبعدها يفتح النموذج',
        modelAnswer: 'نموذج الإجابة',
        modelFigure: 'الدايرة باسم كل مكوّن',
        markYourself: 'درّج نفسك من النموذج',
        marksOutOf: (m: number) => `من ${n(m)}`,
        nextPart: 'الجزء اللي بعده',
        seeScore: 'شوف نتيجتك',
        yourScore: 'نتيجتك في الامتحان',
        marks: (got: number, all: number) => `${n(got)} من ${n(all)} درجة`,
        mcqLine: (got: number, all: number) => `الاختيار من متعدد: ${n(got)} من ${n(all)}`,
        writtenLine: (got: number, all: number) => `الأسئلة المقالية: ${n(got)} من ${n(all)}`,
        best: (s: number, tt: number, attempts: number) => `أحسن نتيجة ليك: ${n(s)} من ${n(tt)} · ${n(attempts)} محاولة`,
        bestNow: ' · دي أحسن محاولة لحد دلوقتي',
        tryAgain: 'جرّب تاني',
        backToExams: 'رجع للاختبارات',
        notFound: 'الامتحان ده مش موجود.',
        langButton: 'English',
        langAria: 'اقفل الترجمة العربية',
        minutes: (m: number) => `${n(m)} دقيقة`,
        noAnswer: 'لسه ما كتبتش',
      }
    : {
        back: 'Back',
        mcqCounter: (i: number, total: number) => `Question ${n(i)} of ${n(total)}`,
        next: 'Next question',
        toWritten: 'Go to the written questions',
        pick: 'Pick an answer to see the correction and the explanation',
        correct: 'Correct',
        wrong: (letter: string) => `Wrong, the answer is ${letter}`,
        partCounter: (i: number, total: number) => `Part ${n(i)} of ${n(total)}`,
        writeHere: 'Write your answer here…',
        reveal: 'Show the model answer',
        revealLocked: 'Write your attempt first, then the model opens',
        modelAnswer: 'Model answer',
        modelFigure: 'The same circuit with every component named',
        markYourself: 'Mark yourself against the model',
        marksOutOf: (m: number) => `of ${n(m)}`,
        nextPart: 'Next part',
        seeScore: 'See your score',
        yourScore: 'Your score on the exam',
        marks: (got: number, all: number) => `${n(got)} of ${n(all)} marks`,
        mcqLine: (got: number, all: number) => `Multiple choice: ${n(got)} of ${n(all)}`,
        writtenLine: (got: number, all: number) => `Written questions: ${n(got)} of ${n(all)}`,
        best: (s: number, tt: number, attempts: number) =>
          `Best so far: ${n(s)} of ${n(tt)} · ${n(attempts)} ${attempts === 1 ? 'attempt' : 'attempts'}`,
        bestNow: ' · this is your best attempt',
        tryAgain: 'Try again',
        backToExams: 'Back to exams',
        notFound: 'That exam does not exist.',
        langButton: 'ترجمة',
        langAria: 'Show the Arabic translation',
        minutes: (m: number) => `${n(m)} minutes`,
        noAnswer: 'Not written yet',
      };

  if (!mock) {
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

  const title = ar ? mock.title : mock.titleEn;
  const course = ar ? mock.course : mock.courseEn;

  const langButton = (
    <button
      type="button"
      onClick={() => {
        const next = ar ? 'en' : 'ar';
        setLang(next);
        try {
          localStorage.setItem(LANG_KEY, next);
        } catch {
          /* وضع خاص */
        }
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

  const finish = () => {
    if (!savedRef.current) {
      savedRef.current = true;
      setBest(saveAttempt(mock.id, mcqScore + writtenScore, mock.marks));
    }
    clearPaperDraft(draftKey);
    setStage('done');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restart = () => {
    savedRef.current = false;
    clearPaperDraft(draftKey);
    setPicks({});
    setTexts({});
    setRevealed({});
    setSelfMarks({});
    setMi(0);
    setPi(0);
    setStage('mcq');
  };

  /* ── شاشة النتيجة ─────────────────────────────────────────────────────── */
  if (stage === 'done') {
    const total = mcqScore + writtenScore;
    const pct = Math.round((total / mock.marks) * 100);
    const mcqMarks = mock.mcqs.length;
    const writtenMarks = mock.marks - mcqMarks;
    const verdict = ar
      ? pct >= 85
        ? 'ده مستوى يعدّي. راجع الأجزاء اللي ناقصة بس وخلاص.'
        : pct >= 60
          ? 'أساس كويس. الأجزاء الناقصة هي اللي ترجع لها النهاردة.'
          : 'محتاج لفة تانية على المنهج. ابدأ من نموذج الإجابة بتاع الأجزاء اللي وقعت فيها.'
      : pct >= 85
        ? 'That is a passing standard. Review only the parts you lost marks on.'
        : pct >= 60
          ? 'A solid base. The parts you lost are what to go back to today.'
          : 'One more pass on the syllabus. Start from the model answers of the parts you lost.';

    return (
      <div className="mx-auto w-full max-w-[560px] pb-10" dir="rtl">
        <div className="rounded-2xl border border-hair bg-card p-5 text-center">
          <div className="mb-2 flex justify-end">{langButton}</div>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-tint text-brand">
            <Trophy className="h-6 w-6" />
          </span>
          <p dir={ar ? 'rtl' : 'ltr'} className="mt-3 text-micro font-semibold text-muted-ink">
            {t.yourScore}
          </p>
          <div dir="ltr" className="mt-1 flex items-baseline justify-center gap-1.5">
            <span className="text-display font-bold leading-none text-ink tnum">{n(total)}</span>
            <span className="text-title font-semibold text-muted-ink">/</span>
            <span className="text-title font-semibold text-muted-ink tnum">{n(mock.marks)}</span>
          </div>
          <div dir="ltr" className="mt-1 flex items-baseline justify-center text-title font-semibold text-brand">
            <span className="tnum">{n(pct)}</span>
            <span>{ar ? '٪' : '%'}</span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div dir={ar ? 'rtl' : 'ltr'} className="mt-3 space-y-1 text-start">
            <p className="text-label font-semibold text-ink tnum">
              {t.mcqLine(mcqScore, mcqMarks)}
            </p>
            <p className="text-label font-semibold text-ink tnum">
              {t.writtenLine(writtenScore, writtenMarks)}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            {parts.map((p) => {
              const got = selfMarks[p.id] ?? 0;
              const full = got >= p.marks;
              return (
                <span
                  key={p.id}
                  dir="ltr"
                  className={`rounded-lg border px-1.5 py-0.5 text-[10px] font-bold tnum ${
                    full
                      ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : got > 0
                        ? 'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                        : 'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {p.id} {n(got)}/{n(p.marks)}
                </span>
              );
            })}
          </div>

          <p dir={ar ? 'rtl' : 'ltr'} className="mt-3 text-label leading-relaxed text-sub">
            {verdict}
          </p>

          {best && (
            <p
              dir={ar ? 'rtl' : 'ltr'}
              className="mt-3 rounded-xl border border-hair bg-canvas px-3 py-2 text-micro text-muted-ink"
            >
              <span className="font-bold text-ink tnum">
                {t.best(best.score, best.total, best.attempts)}
              </span>
              {best.score === total && best.attempts > 1 ? t.bestNow : ''}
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

  /* ── سؤال الاختيار من متعدد ───────────────────────────────────────────── */
  if (stage === 'mcq') {
    const q = mock.mcqs[mi];
    const picked = picks[mi];
    const answered = picked !== undefined;
    const isRight = answered && picked === q.correct;
    const explanation = ar ? q.explanation : q.explanationEn;
    const total = mock.mcqs.length;
    const progress = Math.round(((mi + (answered ? 1 : 0)) / total) * 100);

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
            <p className="truncate text-micro text-muted-ink">
              {course} · {t.minutes(mock.minutes)}
            </p>
          </div>
          {langButton}
        </div>

        <div className="mb-3 flex items-center gap-2">
          <span className="shrink-0 rounded-lg border border-brand-hair bg-brand-tint px-2 py-1 text-micro font-bold text-brand tnum">
            {t.mcqCounter(mi + 1, total)}
          </span>
          <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-track">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="shrink-0 text-micro font-bold text-muted-ink tnum">
            {n(mi + 1)}/{n(total)}
          </span>
        </div>

        <motion.div
          key={q.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl border border-hair bg-card p-4"
        >
          <p dir="ltr" className="text-start text-body font-bold leading-relaxed text-ink">
            {q.promptEn}
          </p>
          {ar && <p className="mt-1.5 text-body-sm leading-relaxed text-muted-ink">{q.prompt}</p>}

          <div className="mt-3 space-y-1.5">
            {q.options.map((option, i) => {
              const isPicked = picked === i;
              const isCorrectOption = i === q.correct;
              const reveal = answered && isCorrectOption;
              const wrongPick = answered && isPicked && !isCorrectOption;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={answered}
                  onClick={() => setPicks((prev) => ({ ...prev, [mi]: i }))}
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
                  <span dir="ltr" className="min-w-0 flex-1 text-start text-body-sm leading-relaxed text-ink">
                    {option}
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
                  {isRight ? t.correct : t.wrong(LETTERS[q.correct])}
                </p>
              </div>
              <div className="mt-2 flex items-start gap-1.5" dir={ar ? 'rtl' : 'ltr'}>
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                <p className="text-start text-body-sm leading-relaxed text-sub">{explanation}</p>
              </div>
            </div>
          )}
        </motion.div>

        <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-hair bg-card px-4 py-2.5 md:static md:mt-3 md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex w-full max-w-[620px] items-center gap-2">
            {answered && mi < total - 1 && (
              <button
                type="button"
                onClick={() => {
                  setMi((v) => Math.min(v + 1, total - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer"
              >
                {t.next}
                <ArrowRight className={`h-4 w-4 ${ar ? 'rotate-180' : ''}`} />
              </button>
            )}
            {answered && mi === total - 1 && (
              <button
                type="button"
                onClick={() => {
                  setStage('written');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer"
              >
                <PenLine className="h-4 w-4" />
                {t.toWritten}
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

  /* ── الأجزاء المكتوبة ─────────────────────────────────────────────────── */
  const part = parts[pi];
  const question = mock.questions.find((q) => q.parts.some((p) => p.id === part.id));
  const text = texts[part.id] ?? '';
  const attempted = text.trim().length >= 12;
  const isRevealed = revealed[part.id] === true;
  const got = selfMarks[part.id];
  const lastPart = pi === parts.length - 1;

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
          <p className="truncate text-micro text-muted-ink">
            {ar ? question?.title : question?.titleEn}
          </p>
        </div>
        {langButton}
      </div>

      <div className="mb-3 flex items-center gap-2">
        <span className="shrink-0 rounded-lg border border-brand-hair bg-brand-tint px-2 py-1 text-micro font-bold text-brand tnum">
          {t.partCounter(pi + 1, parts.length)}
        </span>
        <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-track">
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-300"
            style={{ width: `${Math.round(((pi + (got !== undefined ? 1 : 0)) / parts.length) * 100)}%` }}
          />
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-lg border border-hair bg-card px-2 py-1 text-micro font-bold text-muted-ink tnum">
          {n(part.marks)} {ar ? 'درجة' : 'marks'}
        </span>
      </div>

      <motion.div
        key={part.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="rounded-2xl border border-hair bg-card p-4"
      >
        <div className="flex items-center gap-1.5">
          <span dir="ltr" className="rounded-md bg-canvas px-1.5 py-0.5 text-micro font-bold text-brand tnum">
            {part.id}
          </span>
        </div>
        <p dir="ltr" className="mt-2 text-start text-body font-bold leading-relaxed text-ink">
          {part.promptEn}
        </p>
        {ar && <p className="mt-1.5 text-body-sm leading-relaxed text-muted-ink">{part.prompt}</p>}

        {part.figure && part.id === mock.drawingQuestionId && !isRevealed && (
          <MeterOutCircuit mode="identify" labels={CIRCUIT_LABELS} />
        )}

        <textarea
          value={text}
          onChange={(e) => setTexts((prev) => ({ ...prev, [part.id]: e.target.value }))}
          readOnly={isRevealed}
          dir="auto"
          rows={6}
          placeholder={t.writeHere}
          className="mt-3 w-full resize-y rounded-xl border border-hair bg-canvas px-3 py-2.5 text-body-sm leading-relaxed text-ink outline-none focus:border-brand"
        />

        {!isRevealed && (
          <button
            type="button"
            disabled={!attempted}
            onClick={() => setRevealed((prev) => ({ ...prev, [part.id]: true }))}
            className={`mt-2 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-label font-bold ${
              attempted
                ? 'bg-brand text-brand-ink cursor-pointer'
                : 'border border-dashed border-hair bg-canvas text-muted-ink'
            }`}
          >
            <Lightbulb className="h-4 w-4" />
            {attempted ? t.reveal : t.revealLocked}
          </button>
        )}

        {isRevealed && (
          <div className="mt-3 rounded-xl border border-brand-hair bg-brand-tint/40 p-3">
            <p className="text-label font-bold text-brand">{t.modelAnswer}</p>
            <ul className="mt-2 space-y-1.5">
              {(ar ? part.model : part.modelEn).map((line, i) => (
                <li key={i} dir="auto" className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
                  <span className="text-start text-body-sm leading-relaxed text-ink">{line}</span>
                </li>
              ))}
            </ul>
            {(ar ? part.rubric : part.rubricEn) && (
              <p dir="auto" className="mt-2 rounded-lg bg-card px-2 py-1.5 text-micro leading-relaxed text-muted-ink">
                {ar ? part.rubric : part.rubricEn}
              </p>
            )}

            {part.figure === 'meter-out-circuit' && (
              <>
                <p className="mt-3 text-micro font-bold text-brand">{t.modelFigure}</p>
                <MeterOutCircuit mode="answer" labels={CIRCUIT_LABELS} />
              </>
            )}

            <div className="mt-3">
              <p className="text-micro font-bold text-sub">{t.markYourself}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {Array.from({ length: part.marks + 1 }, (_, m) => {
                  const active = got === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelfMarks((prev) => ({ ...prev, [part.id]: m }))}
                      className={`min-w-9 rounded-lg border px-2 py-1.5 text-label font-bold tnum cursor-pointer ${
                        active
                          ? 'border-brand bg-brand text-brand-ink'
                          : 'border-hair bg-card text-ink'
                      }`}
                    >
                      {n(m)}
                    </button>
                  );
                })}
                <span className="self-center text-micro text-muted-ink tnum">
                  {t.marksOutOf(part.marks)}
                </span>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-hair bg-card px-4 py-2.5 md:static md:mt-3 md:border-0 md:bg-transparent md:p-0">
        <div className="mx-auto flex w-full max-w-[620px] items-center gap-2">
          {isRevealed && got !== undefined ? (
            <button
              type="button"
              onClick={() => {
                if (lastPart) {
                  finish();
                } else {
                  setPi((v) => Math.min(v + 1, parts.length - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer"
            >
              {lastPart ? <Trophy className="h-4 w-4" /> : null}
              {lastPart ? t.seeScore : t.nextPart}
              {lastPart ? null : <ChevronLeft className={`h-4 w-4 ${ar ? '' : 'rotate-180'}`} />}
            </button>
          ) : (
            <p className="h-11 flex-1 rounded-xl border border-dashed border-hair bg-canvas px-3 text-center text-micro leading-[2.75rem] text-muted-ink">
              {isRevealed ? t.markYourself : t.revealLocked}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
