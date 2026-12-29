import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { guideFor, type PageGuide as Guide } from '../../lib/pageGuide';
import { useStudentProfile } from '../../contexts/StudentProfileContext';
import { firstName } from '../../lib/studentProfile';
import { tourDone } from '../../lib/tour';

/* حنكش بيشرح الصفحة اللي الطالب واقف عليها، أول مرة بس.
   - مش مودال: بابل تحت فوق الشريط، الصفحة شغالة وراه عادي.
   - بيتقال مرة واحدة لكل صفحة، وبعدها ما بيرجعش لوحده.
   - مش بيظهر في الرئيسية (هناك الشخصية نفسها بتتكلم)، ولا وهو مخفي. */

const SEEN_KEY = 'dtu-page-guide-seen';
const HINKISH_OFF_KEY = 'dtu-hinkish-off';
const SHOW_AFTER_MS = 1400;
/* بيشرح ويمشي: البابل بيقعد قد ما يتقرا وخلاص، مش بيفضل على الصفحة. */
const AUTO_HIDE_MS = 9000;

function readSeen(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function markSeen(path: string) {
  try {
    const seen = readSeen();
    if (seen.includes(path)) return;
    seen.push(path);
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-80)));
  } catch {
    /* مش مشكلة: هيقولها تاني في الزيارة الجاية */
  }
}

/** حنكش مخفي دلوقتي؟ (نفس منطق الشخصية: ميعاد الإخفاء المؤقت) */
function hinkishHidden(): boolean {
  try {
    const until = Number(localStorage.getItem(HINKISH_OFF_KEY) || 0);
    return until > Date.now();
  } catch {
    return false;
  }
}

export function PageGuide() {
  const { pathname } = useLocation();
  const { profile } = useStudentProfile();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [shown, setShown] = useState(false);
  const hideTimer = useRef<number | null>(null);
  const removeTimer = useRef<number | null>(null);

  /* البابل بيختفي بحركة، وبعدها بيتشال من الصفحة خالص — عشان ما يفضلش
     مستخبي وبياخد اللمس وهو مش ظاهر. */
  const close = () => {
    setShown(false);
    if (removeTimer.current) window.clearTimeout(removeTimer.current);
    removeTimer.current = window.setTimeout(() => setGuide(null), 350);
  };

  const name = firstName(profile?.fullName || '');

  useEffect(() => {
    /* اقفل أي حاجة مفتوحة من صفحة فاتت */
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    setGuide(null);
    setShown(false);

    if (pathname === '/' || hinkishHidden()) return;
    /* لسه فيه جولة أول مرة؟ ما نزحمهوش بشرح صفحة في نفس الوقت */
    if (!tourDone(profile?.savedAt)) return;
    const next = guideFor(pathname);
    if (!next) return;
    if (readSeen().includes(pathname)) return;

    const show = window.setTimeout(() => {
      setGuide(next);
      markSeen(pathname);
      requestAnimationFrame(() => setShown(true));
      hideTimer.current = window.setTimeout(close, AUTO_HIDE_MS);
    }, SHOW_AFTER_MS);

    return () => {
      window.clearTimeout(show);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      if (removeTimer.current) window.clearTimeout(removeTimer.current);
    };
  }, [pathname, profile?.savedAt]);

  if (!guide) return null;

  const lines = [...guide.lines];
  if (name && lines.length) lines[0] = `يا ${name}، ${lines[0]}`;

  return (
    <div
      dir="rtl"
      className={`pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 px-3 transition-all duration-300 ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      }`}
      aria-live="polite"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-2xl border border-hair bg-card p-3 shadow-lg">
        <div className="flex items-start gap-2.5">
          <img
            src="/hinkish/avatar.webp"
            alt=""
            className="mt-0.5 h-8 w-8 shrink-0 rounded-full border border-hair bg-background object-contain"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-body-sm font-bold leading-tight text-ink">حنكش</span>
              <span className="rounded-md bg-brand-tint px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                {guide.title}
              </span>
            </div>
            <div className="mt-1 space-y-1">
              {lines.map((line, index) => (
                <p key={index} className="text-micro leading-relaxed text-sub">
                  {line}
                </p>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="اقفل شرح حنكش"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-hair text-muted-ink cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
