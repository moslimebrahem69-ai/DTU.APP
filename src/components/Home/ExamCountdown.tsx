import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Plus, Trash2, X } from 'lucide-react';

interface ExamEntry { id: string; name: string; date: string; }
const KEY = 'dtu-exam-countdown-v1';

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

export function ExamCountdown() {
  const [exams, setExams] = useState<ExamEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(exams)); }, [exams]);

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
  const field = 'min-h-[44px] w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground';

  return (
    <section className="rounded-3xl border border-border/70 bg-card p-4 shadow-sm space-y-3" aria-label="عداد الامتحانات">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-foreground">
          <div className="rounded-xl bg-rose-500/15 p-2 text-rose-600 dark:text-rose-300"><CalendarClock className="h-5 w-5" /></div>
          <h2 className="text-base font-black">عداد الامتحانات</h2>
        </div>
        <button type="button" onClick={() => setAdding((a) => !a)} className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground cursor-pointer">
          {adding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{adding ? 'إلغاء' : 'أضف امتحان'}
        </button>
      </div>

      {adding && (
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_11rem_auto] gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم المادة" aria-label="اسم المادة" className={field} />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="تاريخ الامتحان" className={field} />
          <button type="button" onClick={add} disabled={!name.trim() || !date} className="min-h-[44px] rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white disabled:opacity-50 cursor-pointer">حفظ</button>
        </div>
      )}

      {upcoming.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          {exams.length === 0 ? 'ضيف مواعيد امتحاناتك (من جدول الكلية) وهيظهرلك فاضل كام يوم على كل واحد.' : 'مفيش امتحانات جاية. ضيف ميعاد جديد.'}
        </p>
      ) : (
        <ul className="space-y-2">
          {upcoming.map((e) => (
            <li key={e.id} className="flex items-center gap-3 rounded-2xl bg-muted/40 p-2.5">
              <div className={`flex h-12 w-16 shrink-0 flex-col items-center justify-center rounded-xl text-center font-black ${e.n <= 3 ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300' : 'bg-primary/15 text-primary'}`}>
                <span className="text-lg leading-none">{e.n}</span>
                <span className="text-[10px] font-bold">{e.n === 1 ? 'يوم' : 'أيام'}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-foreground">{e.name}</div>
                <div className="text-[11px] text-muted-foreground">{label(e.n)} · {parseLocal(e.date).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
              </div>
              <button type="button" onClick={() => setExams((x) => x.filter((y) => y.id !== e.id))} aria-label="احذف الامتحان" className="flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-destructive cursor-pointer"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      {past > 0 && (
        <button type="button" onClick={() => setExams((x) => x.filter((e) => daysLeft(e.date) >= 0))} className="text-[11px] text-muted-foreground underline cursor-pointer">امسح {past} امتحان عدّى</button>
      )}
    </section>
  );
}
