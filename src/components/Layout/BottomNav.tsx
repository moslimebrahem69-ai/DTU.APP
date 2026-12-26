import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, ClipboardList, Timer, Compass } from 'lucide-react';

/* ── الشريط السفلي ────────────────────────────────────────────────────────
   خمس وجهات بتتفتح كل يوم، رموز بس من غير كلام، والعنصر اللي إنت فيه
   بيتقل وزنه وبياخد لون الأكسنت — من غير كبسولة ملوّنة وراه.
   المسار المتداخل بيلوّن أبوه: /college/year2/mechatronics بيلوّن المقررات. */

type NavItem = {
  to: string;
  label: string;
  Icon: typeof Home;
  match: (path: string) => boolean;
};

const ITEMS: NavItem[] = [
  { to: '/', label: 'الرئيسية', Icon: Home, match: (p) => p === '/' },
  { to: '/college', label: 'المقررات', Icon: BookOpen, match: (p) => p === '/college' || p.startsWith('/college/') },
  { to: '/exams', label: 'الاختبارات', Icon: ClipboardList, match: (p) => p === '/exams' || p.startsWith('/exams/') },
  { to: '/timer', label: 'المؤقت', Icon: Timer, match: (p) => p === '/timer' || p.startsWith('/timer/') },
  { to: '/directory', label: 'الدليل', Icon: Compass, match: (p) => p === '/directory' || p.startsWith('/directory/') },
];

export function BottomNav() {
  const { pathname } = useLocation();
  const [timerFullscreen, setTimerFullscreen] = useState(false);

  useEffect(() => {
    const onFullscreen = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setTimerFullscreen(Boolean(detail?.isFullscreen));
    };
    window.addEventListener('dtu_timer_fullscreen', onFullscreen);
    return () => window.removeEventListener('dtu_timer_fullscreen', onFullscreen);
  }, []);

  /* شاشة التركيز في المؤقت مقفولة عن قصد، والشريط بيختفي معاها */
  useEffect(() => {
    if (pathname !== '/timer') setTimerFullscreen(false);
  }, [pathname]);

  if (timerFullscreen) return null;

  return (
    <nav
      aria-label="التنقل السريع"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hair bg-card pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-md sm:max-w-2xl lg:max-w-3xl">
        {ITEMS.map(({ to, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={to} className="flex-1">
              <Link
                to={to}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={`tap-44 flex h-14 items-center justify-center outline-none transition-[color,transform] duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] active:scale-[0.94] active:duration-[120ms] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40 ${
                  active ? 'text-brand' : 'text-muted-ink hover:text-ink'
                }`}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 1.75} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
