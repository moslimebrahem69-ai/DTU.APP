import { useMemo, useState } from 'react';
import { BookOpenCheck, ExternalLink, FileText } from 'lucide-react';
import { EXAM_BANK } from '../../data/examBank';
import { useStudentProfile } from '../../contexts/StudentProfileContext';
import { findDept, findYear } from '../../lib/studentProfile';

const ar = (n: number) => n.toLocaleString('ar-EG');

export function ExamBank({ yearId, deptId }: { yearId?: string | null; deptId?: string | null } = {}) {
  const [open, setOpen] = useState<string | null>(null);
  const [visible, setVisible] = useState(10);
  const [picked, setPicked] = useState<Record<string, number>>({});
  /* أسئلة الحساب: اللي الطالب كتبه، ونتيجة التصحيح. وأسئلة الإجابة
     النموذجية: هل اتفتحت، وتقييم الطالب لنفسه. */
  const [numIn, setNumIn] = useState<Record<string, string>>({});
  const [numOk, setNumOk] = useState<Record<string, boolean>>({});
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [selfOk, setSelfOk] = useState<Record<string, boolean>>({});
  const { profile } = useStudentProfile();

  /* البنك بيتعرض لصاحب فرقته بس: كل مادة في البنك متسجلة من شيتات فرقة وقسم
     معيّنين، فطالب أولى مايشوفش أسئلة تانية كأنها بتاعته. المواد اللي مالهاش
     بنك لفرقته ما بتظهرش خالص، مش بتبان رمادية. */
  const scopeYear = yearId ?? profile?.yearId ?? null;
  const scopeDept = deptId ?? profile?.deptId ?? null;

  const subjects = useMemo(() => {
    if (!scopeYear || !scopeDept) return [];
    return EXAM_BANK.filter((s) => s.yearId === scopeYear && s.deptId === scopeDept);
  }, [scopeYear, scopeDept]);

  const myYear = findYear(scopeYear);
  const myDept = findDept(scopeYear, scopeDept);

  return (
    <section className="mx-auto mt-4 w-full max-w-[800px]">
      <div className="mb-2 flex items-center gap-1.5">
        <BookOpenCheck className="h-4 w-4 text-brand" />
        <h2 className="text-title font-bold text-ink">بنك الأسئلة من الماتريال</h2>
      </div>
      <p className="mb-2 text-micro leading-relaxed text-muted-ink">
        أسئلة متسجلة من شيتات المادة نفسها، لمواد {myYear?.name ?? 'فرقتك'}
        {myDept ? ` · ${myDept.name}` : ''} بس. اللي مش موجود في الملف مش موجود هنا.
      </p>

      {subjects.length === 0 && (
        <div className="rounded-2xl border border-hair bg-card px-3.5 py-6 text-center">
          <p className="text-label text-muted-ink">
            مفيش بنك أسئلة لمواد {myYear?.name ?? 'فرقتك'}
            {myDept ? ` · ${myDept.name}` : ''} لسه.
          </p>
          <p className="mt-1 text-micro leading-relaxed text-muted-ink">
            بنك الأسئلة بيتجمع من شيتات كل مادة، وبيظهر هنا أول ما أسئلة فرقتك تتسجل.
          </p>
        </div>
      )}

      {subjects.map((s) => {
        const isOpen = open === s.id;
        return (
          <div key={s.id} className="mb-2 overflow-hidden rounded-2xl border border-hair bg-card">
            <button
              type="button"
              onClick={() => {
                setOpen(isOpen ? null : s.id);
                setVisible(10);
              }}
              className="tap-44 flex w-full items-center gap-2 px-3 py-2.5 text-start cursor-pointer"
            >
              <span className="min-w-0 shrink">
                <span className="text-body-sm font-bold text-ink">{s.name}</span>
                <span className="mt-0.5 flex items-center gap-1 text-micro text-muted-ink">
                  <FileText className="h-2.5 w-2.5" />
                  {s.source}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <span className="rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-micro font-semibold text-brand">
                  {ar(s.count)} سؤال
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    s.questions.some((q) => q.a !== undefined || q.num || q.model)
                      ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'border-hair bg-canvas text-muted-ink'
                  }`}
                >
                  {s.questions.some((q) => q.a !== undefined || q.num || q.model)
                    ? 'بيصحح'
                    : 'تدريب بدون تصحيح'}
                </span>
              </span>
            </button>

            {isOpen && (
              <div className="border-t border-hair p-2.5">
                <p className="mb-2 rounded-lg bg-canvas px-2 py-1.5 text-micro leading-relaxed text-muted-ink">{s.note}</p>
                <div className="space-y-2">
                  {s.questions.slice(0, visible).map((q) => {
                    const key = `${s.id}-${q.n}`;
                    return (
                      <div key={key} className="rounded-xl border border-hair bg-canvas p-2.5">
                        <p dir="ltr" className="text-start text-label font-semibold leading-relaxed text-ink">
                          {q.n}. {q.q}
                        </p>
                        {/* سؤال بحساب: الطالب يكتب الرقم، والتصحيح على القيمة
                            المحسوبة من معطيات السؤال نفسها. */}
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
                                className="h-9 rounded-lg bg-brand px-3 text-micro font-bold text-brand-ink cursor-pointer"
                              >
                                تحقق
                              </button>
                            </div>
                            {numOk[key] !== undefined && (
                              <p
                                className={`mt-1 text-micro font-semibold ${
                                  numOk[key]
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-rose-700 dark:text-rose-300'
                                }`}
                              >
                                {numOk[key]
                                  ? 'صح'
                                  : `مش مطابق — الإجابة ${q.num.value.toLocaleString('en-US')}${
                                      q.num.unit ? ' ' + q.num.unit : ''
                                    }`}
                              </p>
                            )}
                          </div>
                        )}

                        {/* سؤال مفتوح: الإجابة النموذجية من المادة، والطالب
                            يدرّج نفسه بعد ما يشوفها. */}
                        {q.model && (
                          <div className="mt-1.5">
                            {!shown[key] ? (
                              <button
                                type="button"
                                onClick={() => setShown((p) => ({ ...p, [key]: true }))}
                                className="h-8 rounded-lg border border-brand-hair bg-brand-tint px-3 text-micro font-bold text-brand cursor-pointer"
                              >
                                شوف الإجابة النموذجية
                              </button>
                            ) : (
                              <div className="rounded-lg border border-hair bg-card px-2.5 py-2">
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
                                    className={`h-7 rounded-lg border px-2 text-[10px] font-bold cursor-pointer ${
                                      selfOk[key] === true
                                        ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                        : 'border-hair bg-canvas text-sub'
                                    }`}
                                  >
                                    صح
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setSelfOk((p) => ({ ...p, [key]: false }))}
                                    className={`h-7 rounded-lg border px-2 text-[10px] font-bold cursor-pointer ${
                                      selfOk[key] === false
                                        ? 'border-rose-500/50 bg-rose-500/12 text-rose-700 dark:text-rose-300'
                                        : 'border-hair bg-canvas text-sub'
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
                            const graded = q.a !== undefined && picked[key] !== undefined;
                            const right = graded && q.a === i;
                            const wrong = graded && sel && q.a !== i;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setPicked((p) => ({ ...p, [key]: i }))}
                                dir="ltr"
                                className={`tap-44 flex w-full items-start gap-1.5 rounded-lg border px-2 py-1.5 text-left text-micro leading-relaxed cursor-pointer ${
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
                {visible < s.count && (
                  <button
                    type="button"
                    onClick={() => setVisible((v) => v + 20)}
                    className="tap-44 mt-2 w-full rounded-lg border border-hair bg-card py-2 text-micro font-semibold text-sub cursor-pointer"
                  >
                    عرض {ar(Math.min(20, s.count - visible))} كمان
                  </button>
                )}
                <a
                  href={s.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-44 mt-2 inline-flex items-center gap-1 text-micro font-semibold text-brand"
                >
                  <ExternalLink className="h-3 w-3" />
                  الملف الأصلي
                </a>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
