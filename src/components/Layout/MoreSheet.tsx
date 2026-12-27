import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  CalendarRange,
  ListChecks,
  Timer,
  Sparkles,
  Youtube,
  GraduationCap,
  Store,
  FolderKanban,
  MessageSquare,
  Bell,
  Briefcase,
  BookMarked,
  PenLine,
  Settings,
  UserRound,
  X,
} from 'lucide-react';
import { MOTION, EASE_OUT, EASE_IN } from '../../lib/motion';

/* ── شيت «المزيد» ─────────────────────────────────────────────────────────
   ده باب كل حاجة مش موجودة في الشريط تحت: الوجهات الأربعة اللي في الشريط
   مش بتتكرر هنا، عشان الشيت يبقى للي مش واصل بضغطة. بيتفتح من تحت،
   بيتقفل بالضغط برّه أو بالسحب لتحت، والصفحة اللي إنت فيها بتاخد نفس
   علامة الشريط السفلي. */

type MenuItem = {
  to: string;
  label: string;
  Icon: typeof Home;
  match?: (path: string) => boolean;
};

const MENU: MenuItem[] = [
  { to: '/study-plan', label: 'خطط المذاكرة', Icon: ListChecks, match: (p) => p.startsWith('/study-plan') },
  { to: '/trainings', label: 'التدريبات', Icon: CalendarRange, match: (p) => p.startsWith('/trainings') },
  { to: '/timer', label: 'المؤقت', Icon: Timer, match: (p) => p.startsWith('/timer') },
  { to: '/ai-tools', label: 'أدوات AI', Icon: Sparkles, match: (p) => p.startsWith('/ai-tools') },
  { to: '/youtube', label: 'يوتيوب', Icon: Youtube, match: (p) => p.startsWith('/youtube') },
  { to: '/platforms', label: 'المنصات', Icon: GraduationCap, match: (p) => p.startsWith('/platforms') },
  { to: '/directory', label: 'الدليل', Icon: Store, match: (p) => p.startsWith('/directory') },
  { to: '/projects', label: 'مشروعي', Icon: FolderKanban, match: (p) => p.startsWith('/projects') },
  { to: '/ai-tutor', label: 'اسأل حنكش', Icon: MessageSquare, match: (p) => p.startsWith('/ai-tutor') },
  { to: '/updates', label: 'التحديثات', Icon: Bell, match: (p) => p.startsWith('/updates') },
  { to: '/freelance', label: 'الفريلانس', Icon: Briefcase, match: (p) => p.startsWith('/freelance') },
  { to: '/course', label: 'كورس الفريلانس', Icon: BookMarked, match: (p) => p.startsWith('/course') },
  { to: '/prompts', label: 'برومبتات لينكدإن', Icon: PenLine, match: (p) => p.startsWith('/prompts') },
  { to: '/settings', label: 'الإعدادات', Icon: Settings, match: (p) => p.startsWith('/settings') },
  { to: '/about', label: 'عن المنصة', Icon: UserRound, match: (p) => p.startsWith('/about') },
];

export function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="more-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: MOTION.exit, ease: EASE_IN } }}
            transition={{ duration: MOTION.hover, ease: EASE_OUT }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/45 md:hidden"
          />
          <motion.div
            key="more-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="كل الصفحات"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%', transition: { duration: MOTION.exit, ease: EASE_IN } }}
            transition={{ duration: MOTION.sheet, ease: EASE_OUT }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 700) onClose();
            }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[80vh] overflow-y-auto rounded-t-2xl border-t border-hair bg-card pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:hidden"
          >
            <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-hair" aria-hidden="true" />

            <div className="flex items-center justify-between px-4 pt-2.5">
              <h2 className="text-title font-bold text-ink">كل الصفحات</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="اقفل"
                className="tap-44 grid h-8 w-8 place-items-center rounded-full text-muted-ink transition-colors duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] hover:bg-canvas hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* بيانات الطالب — كانت في الدرج الجانبي، وبقت من هنا */}
            <Link
              to="/settings#edit"
              onClick={onClose}
              className="mx-2.5 mt-2 flex items-center gap-2.5 rounded-xl border border-hair bg-canvas px-3 py-2 text-start"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
                <UserRound className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-semibold text-ink">بياناتي</span>
                <span className="block truncate text-micro text-muted-ink">الفرقة والقسم والسكشن</span>
              </span>
              <span className="shrink-0 text-micro font-semibold text-brand">تعديل</span>
            </Link>

            <ul className="mt-2 grid grid-cols-4 gap-1 px-2.5 pb-1 sm:grid-cols-6">
              {MENU.map(({ to, label, Icon, match }) => {
                const active = match ? match(pathname) : false;
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[62px] flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 transition-colors duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] active:scale-[0.96] ${
                        active
                          ? 'bg-brand-tint text-brand'
                          : 'text-sub hover:bg-canvas hover:text-ink'
                      } ${to === '/ai-tutor' ? 'hanaksh-glow' : ''}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.75} />
                      <span className="text-center text-[10.5px] font-semibold leading-tight">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
