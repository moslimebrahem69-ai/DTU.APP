import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpLeft,
  Bell,
  BellRing,
  CheckCircle2,
  ChevronLeft,
  Flame,
  FolderOpen,
  Heart,
  Info,
  Loader2,
  Megaphone,
  MessageSquare,
  Send,
  ShieldCheck,
  ThumbsUp,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { showPlatformNotification, subscribeToPushNotifications } from '../lib/notifications';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { KIND_LABELS, fetchActiveTrainings, whenLabel, type Training } from '../lib/trainings';
import { useDriveMaterials } from '../lib/driveFeed';
import { markNotificationRead } from '../lib/notificationStore';
import { openInNewTab } from '../utils/urlHelper';
import { Stagger } from '../components/Common/Stagger';

type ReactionKey = 'like' | 'heart' | 'fire';

/* تاريخ الملف بأقرب شكل مفيد: النهارده/امبارح بالساعة، وبعد كده بالتاريخ. */
function materialWhen(iso: string) {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return '';
  const now = new Date();
  const days = Math.floor((now.getTime() - then.getTime()) / 86400000);
  if (days <= 0) return `النهارده ${then.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' })}`;
  if (days === 1) return 'امبارح';
  if (days < 7) return `قبل ${days.toLocaleString('ar-EG')} يوم`;
  return then.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
}

interface AnnouncementComment {
  id: string;
  announcement_id: string;
  student_name: string;
  comment_text: string;
  is_admin_reply: boolean;
  created_at: string;
}

interface AnnouncementRow {
  id: string;
  title: string;
  message: string;
  academic_year: string;
  department: string;
  priority: 'urgent' | 'warning' | 'success' | 'info';
  action_url: string | null;
  action_label: string | null;
  is_active: boolean;
  likes_count: number;
  hearts_count: number;
  fires_count: number;
  created_at: string;
  announcement_comments?: Array<{ count: number }>;
}

interface AnnouncementItem extends Omit<AnnouncementRow, 'announcement_comments'> {
  comments_count: number;
}

const YEAR_FILTER_OPTIONS = [
  { id: 'all', label: 'كل الفرق' },
  { id: 'year1', label: 'الفرقة 1' },
  { id: 'year2', label: 'الفرقة 2' },
  { id: 'year3', label: 'الفرقة 3' },
];

const REACTION_BUTTONS: Array<{ key: ReactionKey; Icon: typeof ThumbsUp; label: string }> = [
  { key: 'like', Icon: ThumbsUp, label: 'تمام' },
  { key: 'heart', Icon: Heart, label: 'شكراً' },
  { key: 'fire', Icon: Flame, label: 'عاش' },
];

const DISMISS_KEY = 'dtu-dismissed-announcements';

function readDismissed(): string[] {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  if (diffSec < 60) return 'الآن';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `منذ ${diffMin} دقيقة`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `منذ ${diffHours} ساعة`;
  const diffDays = Math.floor(diffHours / 24);
  return `منذ ${diffDays} يوم`;
}

/**
 * سطح واحد للتنبيهات: كل إعلانات المنصة وكل التدريبات الجاية في قايمة واحدة.
 * الرئيسية مبقتش فيها بلوك للإعلانات، فالجرس بيفتح هنا.
 */
export function UpdatesPage() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const { items: materials } = useDriveMaterials();

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [selectedYearFilter, setSelectedYearFilter] = useState<string>(
    () => localStorage.getItem('dtu-student-year') || profile?.yearId || 'all'
  );
  const [dismissedIds, setDismissedIds] = useState<string[]>(() => readDismissed());
  const [expandedAnnId, setExpandedAnnId] = useState<string | null>(null);
  const [expandedCommentsId, setExpandedCommentsId] = useState<string | null>(null);
  const [commentsByAnn, setCommentsByAnn] = useState<Record<string, AnnouncementComment[]>>({});
  const [loadingCommentsId, setLoadingCommentsId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [studentName, setStudentName] = useState<string>(
    () => localStorage.getItem('dtu-student-name') || profile?.fullName || ''
  );
  const [userReactions, setUserReactions] = useState<Record<string, ReactionKey[]>>(() => {
    try {
      const saved = localStorage.getItem('dtu-ann-reactions');
      return saved ? (JSON.parse(saved) as Record<string, ReactionKey[]>) : {};
    } catch {
      return {};
    }
  });
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      const [ann, tr] = await Promise.all([
        supabase
          .from('announcements')
          .select('*, announcement_comments(count)')
          .eq('is_active', true)
          .order('created_at', { ascending: false }),
        fetchActiveTrainings(),
      ]);
      if (!alive) return;
      if (!ann.error && ann.data) {
        setAnnouncements(
          (ann.data as AnnouncementRow[]).map((row) => ({
            id: row.id,
            title: row.title,
            message: row.message,
            academic_year: row.academic_year,
            department: row.department,
            priority: row.priority,
            action_url: row.action_url,
            action_label: row.action_label,
            is_active: row.is_active,
            likes_count: Number(row.likes_count) || 0,
            hearts_count: Number(row.hearts_count) || 0,
            fires_count: Number(row.fires_count) || 0,
            created_at: row.created_at,
            comments_count: row.announcement_comments?.[0]?.count ?? 0,
          }))
        );
      }
      if (!tr.missing) setTrainings(tr.rows);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const visibleAnnouncements = useMemo(
    () =>
      announcements.filter((item) => {
        if (dismissedIds.includes(item.id)) return false;
        if (selectedYearFilter !== 'all' && item.academic_year !== 'all' && item.academic_year !== selectedYearFilter) {
          return false;
        }
        return true;
      }),
    [announcements, dismissedIds, selectedYearFilter]
  );

  const priorityOf = (priority: AnnouncementItem['priority']) => {
    switch (priority) {
      case 'urgent':
        return { Icon: AlertTriangle, color: 'text-destructive', label: 'عاجل' };
      case 'warning':
        return { Icon: Megaphone, color: 'text-amber-600', label: 'تنبيه' };
      case 'success':
        return { Icon: CheckCircle2, color: 'text-emerald-600', label: 'تحديث' };
      default:
        return { Icon: Info, color: 'text-brand', label: 'إعلان' };
    }
  };

  const handleEnableNotifications = async () => {
    const permission = await subscribeToPushNotifications(selectedYearFilter);
    setNotifPermission(permission);
    if (permission === 'granted') {
      void showPlatformNotification('تم تفعيل إشعارات DTU ✅', 'هتوصلك التنبيهات والتدريبات الجديدة على تليفونك.');
    }
  };

  const handleYearFilterChange = (yearId: string) => {
    setSelectedYearFilter(yearId);
    localStorage.setItem('dtu-student-year', yearId);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      void subscribeToPushNotifications(yearId);
    }
  };

  const handleToggleReaction = async (announcementId: string, key: ReactionKey) => {
    const currentForAnn = userReactions[announcementId] || [];
    const alreadyReacted = currentForAnn.includes(key);
    const delta = alreadyReacted ? -1 : 1;
    const updatedForAnn = alreadyReacted ? currentForAnn.filter((r) => r !== key) : [...currentForAnn, key];

    const nextReactions = { ...userReactions, [announcementId]: updatedForAnn };
    setUserReactions(nextReactions);
    localStorage.setItem('dtu-ann-reactions', JSON.stringify(nextReactions));

    const colName = key === 'like' ? 'likes_count' : key === 'heart' ? 'hearts_count' : 'fires_count';
    setAnnouncements((prev) =>
      prev.map((ann) => (ann.id === announcementId ? { ...ann, [colName]: Math.max(0, (ann[colName] || 0) + delta) } : ann))
    );

    const { data, error } = await supabase.rpc('toggle_announcement_reaction', {
      row_id: announcementId,
      reaction_type: key,
      delta,
    });
    if (error) {
      console.error('Reaction update failed:', error.message);
      return;
    }
    if (Array.isArray(data) && data[0]) {
      const counts = data[0] as { likes_count: number; hearts_count: number; fires_count: number };
      setAnnouncements((prev) =>
        prev.map((ann) =>
          ann.id === announcementId
            ? {
                ...ann,
                likes_count: Number(counts.likes_count) || 0,
                hearts_count: Number(counts.hearts_count) || 0,
                fires_count: Number(counts.fires_count) || 0,
              }
            : ann
        )
      );
    }
  };

  const handleToggleCommentsSection = async (announcementId: string) => {
    if (expandedCommentsId === announcementId) {
      setExpandedCommentsId(null);
      return;
    }
    setExpandedCommentsId(announcementId);
    if (!commentsByAnn[announcementId]) {
      try {
        setLoadingCommentsId(announcementId);
        const { data, error } = await supabase
          .from('announcement_comments')
          .select('*')
          .eq('announcement_id', announcementId)
          .order('created_at', { ascending: true });
        if (!error && data) {
          setCommentsByAnn((prev) => ({ ...prev, [announcementId]: data as AnnouncementComment[] }));
        }
      } finally {
        setLoadingCommentsId(null);
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent, announcementId: string) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    const cleanText = commentInput.trim();
    if (!cleanName || !cleanText || submittingComment) return;
    try {
      setSubmittingComment(true);
      localStorage.setItem('dtu-student-name', cleanName);
      const { data, error } = await supabase
        .from('announcement_comments')
        .insert([{ announcement_id: announcementId, student_name: cleanName, comment_text: cleanText, is_admin_reply: false }])
        .select()
        .single();
      if (error) throw error;
      if (data) {
        setCommentsByAnn((prev) => ({
          ...prev,
          [announcementId]: [...(prev[announcementId] || []), data as AnnouncementComment],
        }));
        setAnnouncements((prev) =>
          prev.map((ann) => (ann.id === announcementId ? { ...ann, comments_count: ann.comments_count + 1 } : ann))
        );
      }
      setCommentInput('');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleAnnouncementAction = (url: string) => {
    if (url.startsWith('/')) navigate(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  };

  const dismiss = (id: string) => {
    const next = [...dismissedIds, id].slice(-30);
    setDismissedIds(next);
    try {
      localStorage.setItem(DISMISS_KEY, JSON.stringify(next));
    } catch {
      /* التخزين ممكن يكون مقفول */
    }
  };

  return (
    <div className="space-y-8 pb-0">
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-title font-bold text-ink">التنبيهات</h1>
          <p className="mt-0.5 text-body-sm text-muted-ink">إعلانات المنصة والتدريبات الجاية</p>
        </div>
        <button
          type="button"
          onClick={handleEnableNotifications}
          aria-label="تفعيل الإشعارات"
          className="relative -me-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-ink transition-colors active:bg-brand-tint cursor-pointer"
        >
          {notifPermission === 'granted' ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
          {notifPermission !== 'granted' && (
            <i className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand ring-2 ring-background" />
          )}
        </button>
      </header>

      <section>
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h2 className="text-micro font-semibold text-muted-ink">ماتريال جديدة</h2>
          {materials.length > 0 && (
            <span className="text-micro text-muted-ink">{materials.length.toLocaleString('ar-EG')} ملف</span>
          )}
        </div>

        {materials.length === 0 ? (
          <p className="mt-2 rounded-xl border border-hair bg-card px-3 py-4 text-center text-label leading-relaxed text-muted-ink">
            مفيش ماتريال جديدة في موادك دلوقتي. أول ما ينزل ملف في فولدر مادة من موادك هيظهر هنا.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {materials.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    void markNotificationRead(item.id);
                    openInNewTab(item.link);
                  }}
                  className="flex w-full items-start gap-2.5 rounded-xl border border-hair bg-card p-3 text-start transition-colors active:bg-brand-tint cursor-pointer"
                >
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-sky-500/30 bg-sky-500/12 text-sky-800 dark:text-sky-200">
                    <FolderOpen className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-hair bg-canvas px-2 py-0.5 text-[10px] font-semibold text-sub">
                        {item.materialName}
                      </span>
                      <span className="text-[10px] text-muted-ink">{materialWhen(item.firstSeenAt)}</span>
                    </span>
                    <span className="mt-1 block text-label font-semibold leading-snug text-ink" dir="auto">
                      {item.fileName}
                    </span>
                    <span className="mt-0.5 block text-micro text-muted-ink">{item.courseName}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h2 className="text-micro font-semibold text-muted-ink">إعلانات المنصة</h2>
          <div className="flex items-center gap-0.5">
            {YEAR_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleYearFilterChange(opt.id)}
                className={`rounded-md px-1.5 py-0.5 text-micro font-semibold transition-colors cursor-pointer ${
                  selectedYearFilter === opt.id ? 'text-brand' : 'text-muted-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {visibleAnnouncements.length === 0 ? (
          <p className="mt-1 px-1 text-body-sm text-muted-ink">مفيش إعلانات دلوقتي.</p>
        ) : (
          <Stagger name="announcements" className="mt-1 divide-y divide-hair border-y border-hair">
            {visibleAnnouncements.map((item) => {
              const style = priorityOf(item.priority);
              const IconComp = style.Icon;
              const activeReactions = userReactions[item.id] || [];
              const isOpen = expandedAnnId === item.id;
              const isCommentsOpen = expandedCommentsId === item.id;
              const itemComments = commentsByAnn[item.id] || [];

              return (
                <div key={item.id} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedAnnId(isOpen ? null : item.id)}
                    className="flex w-full items-start gap-2.5 py-3 text-start cursor-pointer"
                  >
                    <IconComp className={`mt-[5px] h-3 w-3 shrink-0 ${style.color}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-sm font-semibold leading-snug text-ink">{item.title}</span>
                      <span className="mt-0.5 block text-micro text-muted-ink">
                        {style.label} · {formatRelativeTime(item.created_at)}
                      </span>
                    </span>
                    <ChevronLeft
                      className={`mt-0.5 h-3 w-3 shrink-0 text-muted-ink transition-transform ${isOpen ? 'rotate-90' : ''}`}
                    />
                  </button>

                  {isOpen && (
                    <div className="space-y-2.5 pb-3">
                      <p className="whitespace-pre-line text-body-sm leading-relaxed text-sub">{item.message}</p>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.action_url && (
                          <button
                            type="button"
                            onClick={() => handleAnnouncementAction(item.action_url as string)}
                            className="flex h-7 items-center gap-1 rounded-lg border border-hair bg-card px-2 text-micro font-semibold text-ink cursor-pointer"
                          >
                            <span>{item.action_label || 'عرض التفاصيل'}</span>
                            <ArrowUpLeft className="h-3 w-3" />
                          </button>
                        )}
                        {REACTION_BUTTONS.map((btn) => {
                          const count =
                            btn.key === 'like' ? item.likes_count : btn.key === 'heart' ? item.hearts_count : item.fires_count;
                          const isSelected = activeReactions.includes(btn.key);
                          return (
                            <button
                              key={btn.key}
                              type="button"
                              onClick={() => void handleToggleReaction(item.id, btn.key)}
                              title={btn.label}
                              className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-micro font-semibold cursor-pointer ${
                                isSelected ? 'border-brand/40 bg-brand-tint text-brand' : 'border-hair bg-card text-muted-ink'
                              }`}
                            >
                              <btn.Icon className="h-3 w-3" />
                              <span className="tnum">{count}</span>
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => void handleToggleCommentsSection(item.id)}
                          className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-micro font-semibold cursor-pointer ${
                            isCommentsOpen ? 'border-brand bg-brand text-brand-ink' : 'border-hair bg-card text-muted-ink'
                          }`}
                        >
                          <MessageSquare className="h-3 w-3" />
                          <span className="tnum">{item.comments_count}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => dismiss(item.id)}
                          title="إخفاء"
                          className="ms-auto grid h-7 w-7 place-items-center rounded-lg text-muted-ink cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {isCommentsOpen && (
                        <div className="space-y-2 border-t border-hair pt-2.5">
                          {loadingCommentsId === item.id ? (
                            <div className="flex justify-center py-2">
                              <Loader2 className="h-4 w-4 animate-spin text-brand" />
                            </div>
                          ) : itemComments.length === 0 ? (
                            <p className="text-micro text-muted-ink">مفيش تعليقات. كن أول واحد يسأل.</p>
                          ) : (
                            <div className="max-h-64 space-y-1.5 overflow-y-auto">
                              {itemComments.map((c) => (
                                <div
                                  key={c.id}
                                  className={`rounded-lg border px-2 py-1.5 ${
                                    c.is_admin_reply ? 'border-brand/30 bg-brand-tint' : 'border-hair bg-card'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-1 text-micro font-semibold text-ink">
                                      {c.student_name}
                                      {c.is_admin_reply && (
                                        <span className="flex items-center gap-0.5 rounded bg-brand px-1 text-[9px] text-white">
                                          <ShieldCheck className="h-2.5 w-2.5" /> الإدارة
                                        </span>
                                      )}
                                    </span>
                                    <span className="text-[9px] text-muted-ink">{formatRelativeTime(c.created_at)}</span>
                                  </div>
                                  <p className="mt-0.5 text-micro leading-relaxed text-sub">{c.comment_text}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          <form onSubmit={(e) => handleAddComment(e, item.id)} className="space-y-1.5">
                            <input
                              type="text"
                              required
                              maxLength={60}
                              value={studentName}
                              onChange={(e) => setStudentName(e.target.value)}
                              placeholder="اسمك (مثال: أحمد - سكشن 4)"
                              className="h-8 w-full rounded-lg border border-hair bg-card px-2 text-micro text-ink placeholder:text-muted-ink focus:outline-none focus:ring-1 focus:ring-brand/40"
                            />
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                required
                                maxLength={500}
                                value={commentInput}
                                onChange={(e) => setCommentInput(e.target.value)}
                                placeholder="اكتب سؤالك..."
                                className="h-8 flex-1 rounded-lg border border-hair bg-card px-2 text-micro text-ink placeholder:text-muted-ink focus:outline-none focus:ring-1 focus:ring-brand/40"
                              />
                              <button
                                type="submit"
                                disabled={submittingComment}
                                className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-brand px-2.5 text-micro font-semibold text-white disabled:opacity-40 cursor-pointer"
                              >
                                <Send className="h-3 w-3" />
                                إرسال
                              </button>
                            </div>
                          </form>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </Stagger>
        )}
      </section>

      <section>
        <h2 className="px-1 text-micro font-semibold text-muted-ink">تدريبات وإيفنتس</h2>

        {trainings.length === 0 ? (
          <p className="mt-1 px-1 text-body-sm text-muted-ink">مفيش تدريب متاح دلوقتي.</p>
        ) : (
          <div className="mt-1 divide-y divide-hair border-y border-hair">
            {trainings.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate('/trainings')}
                className="flex w-full items-start gap-2.5 py-3 text-start cursor-pointer"
              >
                <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                <span className="min-w-0 flex-1">
                  <span className="block text-body-sm font-semibold leading-snug text-ink">{t.title}</span>
                  <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">
                    {KIND_LABELS[t.kind]}
                    {t.starts_at ? ` · ${whenLabel(t.starts_at)}` : ''}
                    {t.location ? ` · ${t.location}` : ''}
                  </span>
                </span>
                <ChevronLeft className="mt-0.5 h-3 w-3 shrink-0 text-muted-ink" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
