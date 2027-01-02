import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileUp, Loader2, Sparkles, ListChecks } from 'lucide-react';
import { buildQuizFromFile, listFileQuizzes, NoQuestionsError, NoTextError } from '../../lib/fileQuiz';

/* ── من ملفك لاختبار ────────────────────────────────────────────────────
   الطالب يختار PDF من تليفونه، والتطبيق يستخرج نصه ويبني منه أسئلة من
   محتواه. لو الملف سكانر من غير نص، بنقولها له بصراحة وما بنخترعش أسئلة. */
export function FileQuizPage() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mine] = useState(() => listFileQuizzes());

  const pick = async (file?: File) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const quiz = await buildQuizFromFile(file);
      navigate(`/exams/quiz/${quiz.id}`);
    } catch (e) {
      if (e instanceof NoTextError) {
        setError('الملف ده مفيش فيه نص يتقرا — غالبًا سكانر أو صور. مش هنخترع منه أسئلة. جرّب ملف PDF فيه نص.');
      } else if (e instanceof NoQuestionsError) {
        setError('النص اتقرا، بس ما كانش كفاية لبناء أسئلة منه. جرّب ملف فيه محتوى أكتر.');
      } else {
        setError('حصلت مشكلة وإحنا بنجهّز الاختبار. جرّب تاني.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[560px] pb-10" dir="rtl">
      <div className="mb-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-hair bg-card text-sub cursor-pointer"
          aria-label="رجوع"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <h1 className="text-title font-bold text-ink">اختبار من ملفك</h1>
      </div>

      <div className="rounded-2xl border border-hair bg-card p-4">
        <div className="flex items-center gap-1.5 text-micro font-semibold text-brand">
          <Sparkles className="h-3.5 w-3.5" />
          <span>من محتوى الملف نفسه</span>
        </div>
        <p className="mt-1.5 text-body-sm leading-relaxed text-sub">
          اختار PDF من تليفونك، وإحنا نستخرج نصه ونبني منه أسئلة اختيار من متعدد بتتصحح زي باقي الاختبارات.
          الاختبار بيتحفظ على جهازك لوحدك.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => void pick(e.target.files?.[0])}
        />

        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-brand text-label font-bold text-brand-ink cursor-pointer disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          {busy ? 'بيقرا الملف ويجهّز الأسئلة...' : 'اختار ملف PDF'}
        </button>

        {error && (
          <p className="mt-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-micro leading-relaxed text-ink">
            {error}
          </p>
        )}
      </div>

      {mine.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-2 px-1 text-micro font-semibold text-muted-ink">اختباراتك من ملفاتك</h2>
          <ul className="space-y-1.5">
            {mine.map((quiz) => (
              <li key={quiz.id}>
                <button
                  type="button"
                  onClick={() => navigate(`/exams/quiz/${quiz.id}`)}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-hair bg-card px-3 py-2.5 text-start cursor-pointer"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
                    <ListChecks className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-sm font-semibold text-ink">{quiz.fileName}</span>
                    <span className="mt-0.5 block text-[11px] text-muted-ink">
                      {quiz.questions.length.toLocaleString('ar-EG')} أسئلة من الملف
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
