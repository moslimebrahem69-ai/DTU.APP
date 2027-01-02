import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, ExternalLink, FileText } from 'lucide-react';
import { EXAM_BANK } from '../../data/examBank';

const ar = (n: number) => n.toLocaleString('ar-EG');

/* ── بنك أسئلة مادة واحدة ────────────────────────────────────────────────
   البنك بقى جوه المادة نفسها: الطالب بيفتح مادته ويلاقي «بنك الأسئلة» جنب
   اختباراتها. الصفحة دي بتعرض سيت واحد من البنك بأسئلته وتصحيحه، زي ما كان
   بيتعرض في القسم القديم، بس من غير قسم منفصل في آخر الصفحة. */
export function BankSetPage() {
  const { setId } = useParams<{ setId: string }>();
  const navigate = useNavigate();
  const subject = useMemo(() => EXAM_BANK.find((s) => s.id === setId), [setId]);

  const [visible, setVisible] = useState(10);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [numIn, setNumIn] = useState<Record<string, string>>({});
  const [numOk, setNumOk] = useState<Record<string, boolean>>({});
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [selfOk, setSelfOk] = useState<Record<string, boolean>>({});

  if (!subject) {
    return (
      <div className="mx-auto w-full max-w-[560px] py-10 text-center" dir="rtl">
        <p className="text-label text-muted-ink">مجموعة الأسئلة دي مش موجودة.</p>
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="mt-3 h-10 cursor-pointer rounded-xl bg-brand px-4 text-label font-bold text-brand-ink"
        >
          رجع للاختبارات
        </button>
      </div>
    );
  }

  const graded = subject.questions.some((q) => q.a !== undefined || q.num || q.model);

  return (
    <div className="mx-auto w-full max-w-[820px] pb-10" dir="rtl">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-2 flex items-center gap-1.5 text-micro font-semibold text-muted-ink cursor-pointer"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        رجوع
      </button>

      <div className="mb-2 flex items-center gap-1.5">
        <BookOpenCheck className="h-4 w-4 text-brand" />
        <h1 className="min-w-0 flex-1 truncate text-title font-bold text-ink">{subject.name}</h1>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className="flex items-center gap-1 text-micro text-muted-ink">
          <FileText className="h-2.5 w-2.5" />
          {subject.source}
        </span>
        <span className="rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-micro font-semibold text-brand">
          {ar(subject.count)} سؤال
        </span>
        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
            graded
              ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
              : 'border-hair bg-canvas text-muted-ink'
          }`}
        >
          {graded ? 'بيصحح' : 'تدريب بدون تصحيح'}
        </span>
      </div>

      <p className="mb-2 rounded-lg bg-canvas px-2 py-1.5 text-micro leading-relaxed text-muted-ink">
        {subject.note}
      </p>

      <div className="space-y-2">
        {subject.questions.slice(0, visible).map((q) => {
          const key = `${subject.id}-${q.n}`;
          return (
            <div key={key} className="rounded-xl border border-hair bg-card p-2.5">
              <p dir="ltr" className="text-start text-label font-semibold leading-relaxed text-ink">
                {q.n}. {q.q}
              </p>

              {q.num && (
                <div className="mt-1.5">
                  <div className="flex items-center gap-1.5">
                    <input
                      dir="ltr"
                      inputMode="decimal"
                      value={numIn[key] ?? ''}
                      onChange={(e) => {
                        setNumIn((p) => ({ ...p, [key]: e.target.value }));
                        setNumOk((p) => {
                          const next = { ...p };
                          delete next[key];
                          return next;
                        });
                      }}
                      placeholder="الرقم"
                      className="h-9 w-28 rounded-lg border border-hair bg-card px-2 text-start text-micro text-ink tnum"
                    />
                    {q.num.unit && (
                      <span dir="ltr" className="text-micro text-muted-ink">
                        {q.num.unit}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const typed = Number((numIn[key] ?? '').replace(',', '.').trim());
                        if (!Number.isFinite(typed)) return;
                        const tol = Math.max(Math.abs(q.num!.value) * (q.num!.tol ?? 0.01), 1e-9);
                        setNumOk((p) => ({ ...p, [key]: Math.abs(typed - q.num!.value) <= tol }));
                      }}
                      className="h-9 cursor-pointer rounded-lg bg-brand px-3 text-micro font-bold text-brand-ink"
                    >
                      تحقق
                    </button>
                  </div>
                  {numOk[key] !== undefined && (
                    <p
                      className={`mt-1 text-micro font-semibold ${
                        numOk[key] ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {numOk[key]
                        ? 'صح'
                        : `مش مطابق — الإجابة ${q.num.value.toLocaleString('en-US')}${q.num.unit ? ' ' + q.num.unit : ''}`}
                    </p>
                  )}
                </div>
              )}

              {q.model && (
                <div className="mt-1.5">
                  {!shown[key] ? (
                    <button
                      type="button"
                      onClick={() => setShown((p) => ({ ...p, [key]: true }))}
                      className="h-8 cursor-pointer rounded-lg border border-brand-hair bg-brand-tint px-3 text-micro font-bold text-brand"
                    >
                      شوف الإجابة النموذجية
                    </button>
                  ) : (
                    <div className="rounded-lg border border-hair bg-canvas px-2.5 py-2">
                      <p className="mb-1 text-[10px] font-bold text-muted-ink">الإجابة النموذجية</p>
                      <ul dir="ltr" className="list-disc space-y-1 ps-4 text-start text-micro leading-relaxed text-sub">
                        {q.model.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold text-muted-ink">إجابتك كانت:</span>
                        <button
                          type="button"
                          onClick={() => setSelfOk((p) => ({ ...p, [key]: true }))}
                          className={`h-7 cursor-pointer rounded-lg border px-2 text-[10px] font-bold ${
                            selfOk[key] === true
                              ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : 'border-hair bg-card text-sub'
                          }`}
                        >
                          صح
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelfOk((p) => ({ ...p, [key]: false }))}
                          className={`h-7 cursor-pointer rounded-lg border px-2 text-[10px] font-bold ${
                            selfOk[key] === false
                              ? 'border-rose-500/50 bg-rose-500/12 text-rose-700 dark:text-rose-300'
                              : 'border-hair bg-card text-sub'
                          }`}
                        >
                          غلط
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-1.5 space-y-1">
                {q.o.map((o, i) => {
                  const sel = picked[key] === i;
                  const gradedQ = q.a !== undefined && picked[key] !== undefined;
                  const right = gradedQ && q.a === i;
                  const wrong = gradedQ && sel && q.a !== i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPicked((p) => ({ ...p, [key]: i }))}
                      dir="ltr"
                      className={`tap-44 flex w-full cursor-pointer items-start gap-1.5 rounded-lg border px-2 py-1.5 text-left text-micro leading-relaxed ${
                        right
                          ? 'border-emerald-500/50 bg-emerald-500/12 text-ink'
                          : wrong
                            ? 'border-rose-500/50 bg-rose-500/12 text-ink'
                            : sel
                              ? 'border-brand bg-brand-tint text-ink'
                              : 'border-hair bg-card text-sub'
                      }`}
                    >
                      <span className="font-semibold text-brand">{'ABCD'[i]}.</span>
                      <span>{o}</span>
                    </button>
                  );
                })}
                {q.a !== undefined && picked[key] !== undefined && (
                  <p className="mt-1 text-micro font-semibold text-muted-ink">
                    {picked[key] === q.a ? 'صح' : 'غلط — الصح ' + 'ABCD'[q.a] + '.'}
                  </p>
                )}
                {q.a === undefined && q.o.length > 0 && (
                  <p className="mt-1 text-micro text-muted-ink">
                    {picked[key] === undefined
                      ? 'الملف مفيهوش مفتاح إجابات، فده تدريب بس: اختار اللي تعرفه وسجّل اختيارك.'
                      : 'اختيارك اتسجل. الملف مفيهوش مفتاح إجابات، فالصح مش هيتحسب هنا.'}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {visible < subject.count && (
        <button
          type="button"
          onClick={() => setVisible((v) => v + 20)}
          className="tap-44 mt-2 w-full cursor-pointer rounded-lg border border-hair bg-card py-2 text-micro font-semibold text-sub"
        >
          عرض {ar(Math.min(20, subject.count - visible))} كمان
        </button>
      )}

      <a
        href={subject.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="tap-44 mt-3 inline-flex items-center gap-1 text-micro font-semibold text-brand"
      >
        <ExternalLink className="h-3 w-3" />
        الملف الأصلي
      </a>
    </div>
  );
}
