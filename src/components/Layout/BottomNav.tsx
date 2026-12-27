import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, FileCheck2, CalendarDays, LayoutGrid } from 'lucide-react';
import { MoreSheet } from './MoreSheet';

/* ── الشريط السفلي ────────────────────────────────────────────────────────
   أربع وجهات + باب لكل حاجة. رموز بس من غير كلام، والعنصر اللي إنت فيه
   بيتقل وزنه وبياخد لون الأكسنت — من غير كبسولة ملوّنة وراه.
   المسار المتداخل بيلوّن أبوه: /college/year2/mechatronics بيلوّن الماتريال.
   وأي صفحة مش من الأربعة بتلوّن «المزيد»، لأنها جواه. */

type NavItem = {
  to: string;
  label: string;
  Icon: typeof Home;
  match: (path: string) => boolean;
};

const ITEMS: NavItem[] = [
  { to: '/', label: 'الرئيسية', Icon: Home, match: (p) => p === '/' },
  { to: '/college', label: 'الماتريال', Icon: BookOpen, match: (p) => p === '/college' || p.startsWith('/college/') },
  { to: '/exams', label: 'الاختبارات', Icon: FileCheck2, match: (p) => p === '/exams' || p.startsWith('/exams/') },
  { to: '/schedule', label: 'الجدول', Icon: CalendarDays, match: (p) => p === '/schedule' || p.startsWith('/schedule/') },
];

export function BottomNav() {
  const { pathname } = useLocation();
  const [timerFullscreen, setTimerFullscreen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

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

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  if (timerFullscreen) return null;

  const onPrimary = ITEMS.some((item) => item.match(pathname));
  const moreActive = moreOpen || !onPrimary;

  return (
    <>
      <nav
        aria-label="التنقل السريع"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-hair bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="mx-auto flex max-w-md">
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

          <li className="flex-1">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-label="المزيد"
              aria-expanded={moreOpen}
              className={`tap-44 flex h-14 w-full items-center justify-center outline-none transition-[color,transform] duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] active:scale-[0.94] active:duration-[120ms] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40 cursor-pointer ${
                moreActive ? 'text-brand' : 'text-muted-ink hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-[22px] w-[22px]" strokeWidth={moreActive ? 2.4 : 1.75} />
            </button>
          </li>
        </ul>
      </nav>

      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
}
