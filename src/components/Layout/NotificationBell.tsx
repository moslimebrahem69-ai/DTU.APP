import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BookOpen, CheckCheck, FolderOpen, GraduationCap, Megaphone } from 'lucide-react';
import { useNotifications, type AppNotification, type NotificationType } from '../../lib/notificationStore';
import { openInNewTab } from '../../utils/urlHelper';

const TYPE_META: Record<NotificationType, { label: string; Icon: typeof Bell; cls: string }> = {
  training: { label: 'تدريب', Icon: GraduationCap, cls: 'border-brand-hair bg-brand-tint text-brand' },
  course: { label: 'كورس', Icon: BookOpen, cls: 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' },
  update: { label: 'تحديث', Icon: Megaphone, cls: 'border-amber-500/30 bg-amber-500/12 text-amber-800 dark:text-amber-200' },
  material: { label: 'ماتريال', Icon: FolderOpen, cls: 'border-sky-500/30 bg-sky-500/12 text-sky-800 dark:text-sky-200' },
};

const ar = (n: number) => n.toLocaleString('ar-EG');

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'الآن';
  if (mins < 60) return `قبل ${ar(mins)} دقيقة`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `قبل ${ar(hours)} ساعة`;
  const days = Math.round(hours / 24);
  if (days < 30) return `قبل ${ar(days)} يوم`;
  return new Date(iso).toLocaleDateString('ar-EG');
}

export function NotificationBell() {
  const { items, unread, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const openItem = async (n: AppNotification) => {
    if (!n.read_at) await markRead(n.id);
    setOpen(false);
    if (!n.link) return;
    /* ماتريال Drive رابط خارجي: بنفتحه في تاب جديد بدل ما الراوتر يحاول. */
    if (n.link.startsWith('http')) openInNewTab(n.link);
    else navigate(n.link);
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-hair bg-card text-sub transition-colors hover:text-ink tap-44 cursor-pointer"
        aria-label={unread > 0 ? `الإشعارات، ${ar(unread)} غير مقروء` : 'الإشعارات'}
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -end-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold text-brand-ink">
            {unread > 9 ? '+9' : ar(unread)}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border border-hair bg-card shadow-xl sm:absolute sm:inset-x-auto sm:end-0 sm:top-10 sm:w-[340px]">
          <div className="flex items-center justify-between gap-2 border-b border-hair px-3 py-2">
            <span className="text-label font-bold text-ink">الإشعارات</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => void markAllRead()}
                className="flex items-center gap-1 text-micro font-semibold text-brand cursor-pointer"
              >
                <CheckCheck className="h-3 w-3" />
                علّم الكل كمقروء
              </button>
            )}
          </div>

          <div className="max-h-[60vh] overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-3 py-6 text-center text-label text-muted-ink">مفيش إشعارات لسه.</p>
            ) : (
              items.map((n) => {
                const meta = TYPE_META[n.type] ?? TYPE_META.update;
                const Icon = meta.Icon;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => void openItem(n)}
                    className={`flex w-full items-start gap-2 border-b border-hair px-3 py-2.5 text-start last:border-0 cursor-pointer ${
                      n.read_at ? 'bg-card' : 'bg-brand-tint/40'
                    }`}
                  >
                    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border ${meta.cls}`}>
                      <Icon className="h-3 w-3" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="text-micro font-semibold text-brand">{meta.label}</span>
                        <span className="text-[10px] text-muted-ink">{timeAgo(n.created_at)}</span>
                        {!n.read_at && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
                      </span>
                      <span className="mt-0.5 block text-label font-semibold leading-snug text-ink">{n.title}</span>
                      {n.body && <span className="mt-0.5 block line-clamp-2 text-micro leading-relaxed text-sub">{n.body}</span>}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
