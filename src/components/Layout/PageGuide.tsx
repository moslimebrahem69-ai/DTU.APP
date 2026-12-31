import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { guideFor, type PageGuide as Guide } from '../../lib/pageGuide';
import { HankashBubble } from './HankashBubble';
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
    /* ولا شرح صفحة فوق ورقة امتحان: بيغطي خانة الإجابة */
    if (pathname.startsWith('/exams')) return;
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

  return <HankashBubble title={guide.title} lines={lines} shown={shown} onClose={close} />;
}
