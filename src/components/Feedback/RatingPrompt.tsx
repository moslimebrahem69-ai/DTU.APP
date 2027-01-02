import { useEffect, useState } from 'react';
import { Star, X, Check } from 'lucide-react';
import { getSupabase } from '../../lib/supabaseLazy';
import { useStudentProfile } from '../../contexts/StudentProfileContext';

/* تقييم داخل التطبيق: بيظهر بعد ما الطالب يكون استخدم التطبيق فعلاً كام مرة
   على مدى أيام، مش أول ما يفتح. التقييم بيتخزن في app_feedback، ولوحة الأدمن
   بتعرض المتوسط والأحدث. لو قال «مش دلوقتي» ما بنسألوش تاني 120 يوم. */

const KEY = 'dtu-rating-state-v1';
const MIN_OPENS = 6;
const MIN_DAYS = 3;
const COOLDOWN_DAYS = 120;

type State = { firstSeen: string; opens: number; askedAt?: string; ratedAt?: string };

const DAY = 24 * 60 * 60 * 1000;

function read(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      if (parsed && typeof parsed.opens === 'number' && parsed.firstSeen) return parsed;
    }
  } catch {
    /* تخزين مقفول */
  }
  return { firstSeen: new Date().toISOString(), opens: 0 };
}

function write(state: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* تخزين مقفول */
  }
}

/** بتتنادى مرة كل فتح للتطبيق. */
export function trackAppOpen() {
  const state = read();
  write({ ...state, opens: state.opens + 1 });
}

function shouldAsk(state: State): boolean {
  if (state.ratedAt) return false;
  if (state.opens < MIN_OPENS) return false;
  if (Date.now() - new Date(state.firstSeen).getTime() < MIN_DAYS * DAY) return false;
  if (state.askedAt && Date.now() - new Date(state.askedAt).getTime() < COOLDOWN_DAYS * DAY) return false;
  return true;
}

export function RatingPrompt() {
  const { profile } = useStudentProfile();
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  /* حنكش بيفتح نفس البانل ده لما حد يلمس «قول رأيك» */
  useEffect(() => {
    const openIt = () => setOpen(true);
    window.addEventListener('dtu-feedback', openIt);
    return () => window.removeEventListener('dtu-feedback', openIt);
  }, []);

  useEffect(() => {
    const state = read();
    if (!shouldAsk(state)) return;
    write({ ...state, askedAt: new Date().toISOString() });
    const timer = setTimeout(() => setOpen(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  const submit = async () => {
    if (!stars || busy) return;
    setBusy(true);
    setFailed(false);
    const supabase = await getSupabase();
    const { error } = await supabase.from('app_feedback').insert({
      rating: stars,
      message: note.trim() || 'تقييم من داخل التطبيق',
      name: profile?.fullName ?? null,
      contact: null,
      page: 'تقييم التطبيق',
      resolved: false,
    });
    setBusy(false);
    if (error) {
      setFailed(true);
      return;
    }
    const state = read();
    write({ ...state, ratedAt: new Date().toISOString() });
    setSent(true);
    setTimeout(() => setOpen(false), 1400);
  };

  return (
    <div
      className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[60] sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[420px] sm:-translate-x-1/2"
      role="dialog"
      aria-label="تقييم التطبيق"
      dir="rtl"
    >
      <div className="rounded-2xl border border-hair bg-card p-4 shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-label font-bold text-ink">إيه رأيك في المنصة؟</h2>
            <p className="mt-0.5 text-micro text-muted-ink">تقييمك بيساعدنا نظبط اللي بعده.</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="إغلاق"
            className="tap-44 -me-1 grid h-8 w-8 place-items-center rounded-full text-muted-ink hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sent ? (
          <div className="mt-4 flex items-center gap-2 text-label font-semibold text-emerald-600">
            <Check className="h-4 w-4" /> شكراً، وصلنا تقييمك.
          </div>
        ) : (
          <>
            <div className="mt-3 flex items-center justify-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStars(n)}
                  aria-label={`${n} من 5`}
                  aria-pressed={stars === n}
                  className="tap-44 grid h-10 w-10 place-items-center cursor-pointer"
                >
                  <Star
                    className={`h-7 w-7 transition-colors ${n <= stars ? 'fill-amber-400 text-amber-400' : 'text-muted-ink/40'}`}
                  />
                </button>
              ))}
            </div>

            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={400}
              placeholder="تحب تقولنا حاجة كمان؟ (اختياري)"
              className="mt-3 w-full resize-none rounded-xl border border-hair bg-background px-3 py-2 text-body text-ink placeholder:text-muted-ink focus:outline-none focus:border-brand"
            />

            {failed && <p className="mt-2 text-micro text-destructive">التقييم مابعتش. جرّب تاني.</p>}

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={submit}
                disabled={!stars || busy}
                className="h-10 flex-1 rounded-xl bg-brand text-label font-bold text-brand-ink disabled:opacity-50 cursor-pointer"
              >
                {busy ? 'بيتبعت…' : 'ابعت التقييم'}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-10 rounded-xl px-3 text-label text-muted-ink hover:text-ink cursor-pointer"
              >
                مش دلوقتي
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
