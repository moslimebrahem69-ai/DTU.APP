import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';

export interface ExamEntry { id: string; name: string; date: string; }
export const EXAM_STORAGE_KEY = 'dtu-exam-countdown-v1';
/* أي حفظ أو حذف بيبلّغ الصفحة اللي بره عشان كارت «أقرب امتحان» يتحدّث
   فورًا، بدل ما يفضل يقول «مفيش امتحان مسجّل» لحد ما الصفحة تتعمل reload. */
export const EXAMS_CHANGED_EVENT = 'dtu-exams-changed';

/** نفس القائمة اللي المستخدم بيضيفها بنفسه — الرئيسية بتقراها من هنا. */
export function readUserExams(): ExamEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(EXAM_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? (raw as ExamEntry[]) : [];
  } catch {
    return [];
  }
}

function parseLocal(date: string): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
export function daysLeft(date: string, now = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((parseLocal(date).getTime() - today.getTime()) / 86400000);
}
function label(n: number) {
  if (n === 0) return 'النهاردة';
  if (n === 1) return 'بكرة';
  if (n === 2) return 'بعد يومين';
  if (n <= 10) return `${n} أيام`;
  return `${n} يوم`;
}

/**
 * قائمة امتحانات المستخدم: إضافة وحذف. بتتعرض جوه كارت «أقرب امتحان» في الرئيسية.
 */
export function ExamCountdown() {
  const [exams, setExams] = useState<ExamEntry[]>(() => readUserExams());
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(exams));
    window.dispatchEvent(new CustomEvent(EXAMS_CHANGED_EVENT));
  }, [exams]);

  const upcoming = useMemo(
    () => exams.map((e) => ({ ...e, n: daysLeft(e.date) })).filter((e) => e.n >= 0).sort((a, b) => a.n - b.n),
    [exams]
  );
  const past = exams.length - upcoming.length;

  const add = () => {
    if (!name.trim() || !date) return;
    setExams((x) => [...x, { id: Math.random().toString(36).slice(2, 9), name: name.trim(), date }]);
    setName(''); setDate(''); setAdding(false);
  };

  const field = 'min-h-[38px] w-full rounded-lg border border-hair bg-background px-2.5 text-body-sm text-ink placeholder:text-muted-ink';

  return (
    <section aria-label="امتحاناتك" className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-label font-semibold text-sub">امتحاناتك</h2>
        <button
          type="button"
          onClick={() => setAdding((a) => !a)}
          className="flex items-center gap-1 rounded-lg border border-hair bg-card px-2 h-7 text-micro font-semibold text-ink cursor-pointer"
        >
          {adding ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          {adding ? 'إلغاء' : 'أضف'}
        </button>
      </div>

      {adding && (
        <div className="grid grid-cols-1 gap-1.5">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم المادة" aria-label="اسم المادة" className={field} />
          <div className="flex gap-1.5">
            {/* التاريخ بياخد شكل المتصفح (mm/dd/yyyy) في صفحة عربية. بنخفي
                نص المتصفح ونحطّ تلميح عربي مكانه، والتقويم نفسه بيفضل نفسه. */}
            <div className="relative min-w-0 flex-1">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="تاريخ الامتحان"
                className={`${field} ${date ? '' : 'text-transparent'}`}
              />
              {!date && (
                <span className="pointer-events-none absolute inset-y-0 start-2.5 flex items-center text-body-sm text-muted-ink">
                  يوم/شهر/سنة
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={add}
              disabled={!name.trim() || !date}
              className="h-[38px] shrink-0 rounded-lg bg-brand px-3 text-body-sm font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              حفظ
            </button>
          </div>
        </div>
      )}

      {upcoming.length === 0 ? (
        <p className="text-micro text-sub leading-relaxed">
          {exams.length === 0
            ? 'ضيف مواعيد امتحاناتك من جدول الكلية وهنحسبلك فاضل كام يوم على كل واحد.'
            : 'مفيش امتحانات جاية. ضيف ميعاد جديد.'}
        </p>
      ) : (
        <ul>
          {upcoming.map((e) => (
            <li key={e.id} className="flex items-center gap-2.5 border-t border-hair py-2 first:border-t-0 first:pt-1">
              <div className="flex h-8 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-tint text-brand tnum">
                <span className="text-body font-bold leading-none">{e.n}</span>
                <span className="text-[8px] font-semibold leading-none mt-0.5">{e.n === 1 ? 'يوم' : 'أيام'}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-body-sm font-semibold text-ink">{e.name}</div>
                <div className="text-micro text-muted-ink">
                  {label(e.n)} · {parseLocal(e.date).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExams((x) => x.filter((y) => y.id !== e.id))}
                aria-label="احذف الامتحان"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-ink hover:text-destructive cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {past > 0 && (
        <button
          type="button"
          onClick={() => setExams((x) => x.filter((e) => daysLeft(e.date) >= 0))}
          className="text-micro text-muted-ink underline cursor-pointer"
        >
          امسح {past} امتحان عدّى
        </button>
      )}
    </section>
  );
}
