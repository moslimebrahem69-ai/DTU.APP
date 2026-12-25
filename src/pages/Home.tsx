import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Youtube,
  GraduationCap,
  BookOpen,
  Timer,
  FileCheck2,
  ChevronLeft,
  Sparkles,
  Megaphone,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  ArrowUpLeft,
  MessageSquare,
  Send,
  ShieldCheck,
  Loader2,
  Bell,
  BellRing,
  ThumbsUp,
  Heart,
  Flame,
  ArrowLeft,
  FolderKanban,
  Store,
} from 'lucide-react';
import { ExamCountdown, readUserExams, daysLeft } from '../components/Home/ExamCountdown';
import { WeekAhead } from '../components/Home/WeekAhead';
import { supabase } from '../lib/supabase';
import { showPlatformNotification, subscribeToPushNotifications } from '../lib/notifications';
import { FINALS_PLAN } from '../data/finalsData';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { firstName as profileFirstName } from '../lib/studentProfile';
import { SCHEDULE_DATA, PERIODS } from '../data/scheduleData';
import { slotKind, placeAddsInfo } from '../data/slotKind';
import { todayFocusMinutes } from '../lib/focusLog';
import {
  KIND_LABELS,
  fetchActiveTrainings,
  isSoon,
  timeRangeLabel,
  whenLabel,
  type Training,
} from '../lib/trainings';

type ReactionKey = 'like' | 'heart' | 'fire';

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

interface HomeTool {
  id: string;
  title: string;
  icon: typeof BookOpen;
  route: string;
  /** صف كامل تحت التلاتة: الأداة الجديدة بتتعرض لوحدها عشان تبان */
  wide?: boolean;
  note?: string;
}

/* أدوات الرئيسية — نفس المسارات الموجودة في التطبيق */
const tools: HomeTool[] = [
  { id: 'college', title: 'المقررات', icon: BookOpen, route: '/college' },
  { id: 'ai-tools', title: 'مواقع AI', icon: Sparkles, route: '/ai-tools' },
  { id: 'youtube', title: 'يوتيوب', icon: Youtube, route: '/youtube' },
  { id: 'exams', title: 'الاختبارات', icon: FileCheck2, route: '/exams' },
  { id: 'platforms', title: 'المنصات', icon: GraduationCap, route: '/platforms' },
  { id: 'timer', title: 'المؤقت', icon: Timer, route: '/timer' },
  {
    id: 'projects',
    title: 'مشروعي',
    icon: FolderKanban,
    route: '/projects',
    wide: true,
    note: 'المكونات والتكلفة والمهام',
  },
  {
    id: 'directory',
    title: 'الدليل',
    icon: Store,
    route: '/directory',
    wide: true,
    note: 'موردين مكونات وتصنيع في مصر',
  },
];

const DAY_LABEL: Record<string, string> = {
  Monday: 'الأثنين',
  Tuesday: 'الثلاثاء',
  Wednesday: 'الأربعاء',
  Thursday: 'الخميس',
};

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

/** جدول الكلية مكتوب بساعة 12: 09:00 صباحاً و02:00 بعد الظهر — بنحوّلها لـ24 ساعة الأول. */
function to24(hhmm: string): { h: number; m: number } {
  const [rawH, rawM] = hhmm.split(':').map(Number);
  const h = rawH <= 6 ? rawH + 12 : rawH;
  return { h, m: rawM || 0 };
}

function timeLabel(hhmm: string): string {
  const { h, m } = to24(hhmm);
  const suffix = h >= 12 ? 'م' : 'ص';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** المحاضرة القادمة من جدول الكلية الحقيقي، حسب سكشن الطالب. */
/** جدول النهاردة للسكشن بتاع الطالب، وأقرب يوم فيه محاضرات لو النهاردة فاضي. */
function todayPlan(section: number, now = new Date()) {
  const dayIndex: Record<string, number> = { Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4 };
  const dayKeys = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'];

  const forDay = (day: string) =>
    SCHEDULE_DATA
      .filter((item) => item.day === day && (item.type === 'lecture' || !item.sections || item.sections.includes(section)))
      .map((item) => {
        const period = PERIODS.find((p) => p.period === item.periods[0]);
        const begin = period ? to24(period.time.split(' - ')[0]) : { h: 9, m: 0 };
        return {
          id: item.id,
          course: item.course,
          kind: slotKind(item),
          time: period ? timeLabel(period.time.split(' - ')[0]) : '',
          place: placeAddsInfo(item) ? item.location || '' : '',
          start: begin.h * 60 + begin.m,
        };
      })
      .sort((a, b) => a.start - b.start);

  const todayName = dayKeys.find((d) => dayIndex[d] === now.getDay()) ?? null;
  const todayItems = todayName ? forDay(todayName) : [];
  if (todayItems.length > 0) {
    return { today: todayName, items: todayItems, next: null as null | { day: string; count: number } };
  }
  for (let offset = 1; offset <= 7; offset++) {
    const name = dayKeys.find((d) => dayIndex[d] === (now.getDay() + offset) % 7);
    if (!name) continue;
    const items = forDay(name);
    if (items.length > 0) {
      return { today: todayName, items: [], next: { day: DAY_LABEL[name] ?? name, count: items.length } };
    }
  }
  return { today: todayName, items: [], next: null as null | { day: string; count: number } };
}

function slotCount(n: number): string {
  const num = n.toLocaleString('ar-EG');
  if (n === 1) return 'محاضرة واحدة';
  if (n === 2) return 'محاضرتين';
  if (n <= 10) return `${num} محاضرات`;
  return `${num} محاضرة`;
}

export function Home() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [selectedYearFilter, setSelectedYearFilter] = useState<string>(() => {
    return localStorage.getItem('dtu-student-year') || profile?.yearId || 'all';
  });
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [expandedAnnId, setExpandedAnnId] = useState<string | null>(null);
  const [examPanelOpen, setExamPanelOpen] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState<number>(() => todayFocusMinutes());
  /* آخر الصفحة: إعلانات وتدريبات كقايمة مضغوطة، مش كروت في أول الصفحة. */
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [feedOpen, setFeedOpen] = useState(false);
  /* ذيل الصفحة: بنقيس المساحة الفاضية تحت آخر كارت. لو فيه مساحة
     حقيقية بنحط فيها جدول الطالب، ولو الصفحة طويلة مفيش حاجة بتتكرر. */
  const tailProbeRef = useRef<HTMLDivElement | null>(null);
  const [tailRoom, setTailRoom] = useState(0);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const [userReactions, setUserReactions] = useState<Record<string, ReactionKey[]>>(() => {
    try {
      const saved = localStorage.getItem('dtu-ann-reactions');
      return saved ? (JSON.parse(saved) as Record<string, ReactionKey[]>) : {};
    } catch {
      return {};
    }
  });

  const [expandedCommentsId, setExpandedCommentsId] = useState<string | null>(null);
  const [commentsByAnn, setCommentsByAnn] = useState<Record<string, AnnouncementComment[]>>({});
  const [loadingCommentsId, setLoadingCommentsId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState<string>(() => {
    return localStorage.getItem('dtu-student-name') || profile?.fullName || '';
  });
  const [commentInput, setCommentInput] = useState<string>('');
  const [submittingComment, setSubmittingComment] = useState<boolean>(false);

  /* ── البيانات الحقيقية ─────────────────────────────────────────── */
  const nextExam = useMemo(() => {
    const today = new Date();
    const fromPlan = FINALS_PLAN.filter(
      (e) =>
        (!e.yearId || e.yearId === profile?.yearId) && (!e.deptId || e.deptId === profile?.deptId)
    ).map((e) => ({
      id: e.id,
      name: e.course,
      date: e.date,
      hall: e.hall,
      route: e.route,
      n: daysLeft(e.date, today),
    }));
    const fromUser = readUserExams().map((e) => ({
      id: e.id,
      name: e.name,
      date: e.date,
      hall: undefined as string | undefined,
      route: '/exams',
      n: daysLeft(e.date, today),
    }));
    return [...fromPlan, ...fromUser].filter((e) => e.n >= 0).sort((a, b) => a.n - b.n)[0] ?? null;
  }, [profile?.yearId, profile?.deptId]);

  const plan = useMemo(() => todayPlan(profile?.section ?? 1), [profile?.section]);

  const studentFirstName = useMemo(() => profileFirstName(profile?.fullName ?? ''), [profile?.fullName]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'صباح الخير';
    if (hour < 17) return 'مساء الخير';
    return 'مساء الخير';
  }, []);

  const todayLabel = useMemo(
    () => new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }),
    []
  );

  const examDateLabel = useMemo(() => {
    if (!nextExam) return '';
    const [y, m, d] = nextExam.date.split('-').map(Number);
    const label = new Date(y, m - 1, d).toLocaleDateString('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return nextExam.hall ? `${label} · ${nextExam.hall}` : label;
  }, [nextExam]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await fetchActiveTrainings();
      if (!alive || res.missing) return;
      setTrainings(res.rows.filter(isSoon).slice(0, 3));
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') setFocusMinutes(todayFocusMinutes());
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => {
    const measure = () => {
      const el = tailProbeRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setTailRoom(Math.max(0, Math.round(window.innerHeight - rect.bottom)));
    };
    measure();
    const t = setTimeout(measure, 600);
    const t2 = setTimeout(measure, 1600);
    const t3 = setTimeout(measure, 2600);
    const t4 = setTimeout(measure, 4000);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      window.removeEventListener('resize', measure);
    };
  }, [announcements.length]);

  /* ── إعلانات المنصة (Supabase) ─────────────────────────────────── */
  useEffect(() => {
    async function fetchAnnouncements() {
      const { data, error } = await supabase
        .from('announcements')
        .select('*, announcement_comments(count)')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (!error && data) {
        const mapped: AnnouncementItem[] = (data as AnnouncementRow[]).map((row) => ({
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
        }));
        setAnnouncements(mapped);
      }
    }

    fetchAnnouncements();

    const channel = supabase
      .channel('home-announcements-feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'announcements' },
        (payload) => {
          const newRow = payload.new as AnnouncementRow;
          if (!newRow.is_active) return;

          const item: AnnouncementItem = {
            id: newRow.id,
            title: newRow.title,
            message: newRow.message,
            academic_year: newRow.academic_year,
            department: newRow.department,
            priority: newRow.priority,
            action_url: newRow.action_url,
            action_label: newRow.action_label,
            is_active: newRow.is_active,
            likes_count: Number(newRow.likes_count) || 0,
            hearts_count: Number(newRow.hearts_count) || 0,
            fires_count: Number(newRow.fires_count) || 0,
            created_at: newRow.created_at,
            comments_count: 0,
          };

          setAnnouncements((prev) => (prev.some((a) => a.id === item.id) ? prev : [item, ...prev]));

          void showPlatformNotification(`📢 ${newRow.title}`, newRow.message, {
            url: newRow.action_url,
            id: newRow.id,
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const handleEnableNotifications = async () => {
    const permission = await subscribeToPushNotifications(selectedYearFilter);
    setNotifPermission(permission);
    if (permission === 'granted') {
      void showPlatformNotification(
        'تم تفعيل إشعارات منصة DTU ✅',
        'هتوصلك التنبيهات والاختبارات الجديدة على تليفونك حتى لو التطبيق مقفول.'
      );
    }
  };

  const handleYearFilterChange = (yearId: string) => {
    setSelectedYearFilter(yearId);
    localStorage.setItem('dtu-student-year', yearId);
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      void subscribeToPushNotifications(yearId);
    }
  };

  const handleToggleReaction = async (announcementId: string, key: ReactionKey) => {
    const currentForAnn = userReactions[announcementId] || [];
    const alreadyReacted = currentForAnn.includes(key);
    const delta = alreadyReacted ? -1 : 1;

    const updatedForAnn = alreadyReacted
      ? currentForAnn.filter((r) => r !== key)
      : [...currentForAnn, key];

    const nextReactions = { ...userReactions, [announcementId]: updatedForAnn };
    setUserReactions(nextReactions);
    localStorage.setItem('dtu-ann-reactions', JSON.stringify(nextReactions));

    const colName = key === 'like' ? 'likes_count' : key === 'heart' ? 'hearts_count' : 'fires_count';

    setAnnouncements((prev) =>
      prev.map((ann) =>
        ann.id === announcementId ? { ...ann, [colName]: Math.max(0, (ann[colName] || 0) + delta) } : ann
      )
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
      const updatedCounts = data[0] as {
        likes_count: number;
        hearts_count: number;
        fires_count: number;
      };
      setAnnouncements((prev) =>
        prev.map((ann) =>
          ann.id === announcementId
            ? {
                ...ann,
                likes_count: Number(updatedCounts.likes_count) || 0,
                hearts_count: Number(updatedCounts.hearts_count) || 0,
                fires_count: Number(updatedCounts.fires_count) || 0,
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
          setCommentsByAnn((prev) => ({
            ...prev,
            [announcementId]: data as AnnouncementComment[],
          }));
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
        .insert([
          {
            announcement_id: announcementId,
            student_name: cleanName,
            comment_text: cleanText,
            is_admin_reply: false,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setCommentsByAnn((prev) => ({
          ...prev,
          [announcementId]: [...(prev[announcementId] || []), data as AnnouncementComment],
        }));
        setAnnouncements((prev) =>
          prev.map((ann) =>
            ann.id === announcementId ? { ...ann, comments_count: ann.comments_count + 1 } : ann
          )
        );
      }
      setCommentInput('');
    } finally {
      setSubmittingComment(false);
    }
  };

  const visibleAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      if (dismissedIds.includes(item.id)) return false;
      if (
        selectedYearFilter !== 'all' &&
        item.academic_year !== 'all' &&
        item.academic_year !== selectedYearFilter
      ) {
        return false;
      }
      return true;
    });
  }, [announcements, dismissedIds, selectedYearFilter]);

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

  const handleAnnouncementAction = (url: string) => {
    if (url.startsWith('/')) {
      navigate(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="space-y-4 pb-0">
      {/* ── الترحيب: نص على الخلفية، من غير كارت ─────────────────── */}
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-title font-bold text-ink">
            {greeting}
            {studentFirstName ? `، ${studentFirstName}` : ''}
          </h1>
          <p className="mt-0.5 text-body-sm text-muted-ink">{todayLabel}</p>
        </div>
        <button
          type="button"
          onClick={handleEnableNotifications}
          aria-label="الإشعارات"
          className="relative -me-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-ink transition-colors active:bg-brand-tint cursor-pointer"
        >
          {notifPermission === 'granted' ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
          {notifPermission !== 'granted' && (
            <i className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand ring-2 ring-background" />
          )}
        </button>
      </header>

      {/* ── الهيرو: أقرب امتحان. السطح الوحيد اللي بيرتفع في الصفحة ── */}
      <section className="rounded-2xl border border-brand-hair bg-card px-4 py-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-micro font-semibold text-brand">أقرب امتحان</span>
          <button
            type="button"
            onClick={() => setExamPanelOpen((v) => !v)}
            className="text-micro font-medium text-muted-ink cursor-pointer"
          >
            {examPanelOpen ? 'إغلاق' : 'كل الامتحانات'}
          </button>
        </div>

        {nextExam ? (
          <button
            type="button"
            onClick={() => navigate(nextExam.route || '/exams')}
            className="mt-2 flex w-full items-end gap-3 text-start cursor-pointer"
          >
            {nextExam.n === 0 ? (
              <span className="shrink-0 text-title font-bold leading-none text-brand">النهاردة</span>
            ) : (
              <span className="flex shrink-0 items-baseline gap-1">
                <span className="tnum text-display font-bold leading-none text-ink">{nextExam.n}</span>
                <span className="text-body-sm text-sub">يوم</span>
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block line-clamp-2 text-body font-bold leading-snug text-ink">{nextExam.name}</span>
              <span className="mt-0.5 block text-body-sm text-muted-ink">{examDateLabel}</span>
            </span>
            <span className="hidden shrink-0 items-center gap-0.5 pb-0.5 text-micro font-semibold text-brand min-[360px]:flex">
              راجع
              <ArrowLeft className="h-3 w-3" />
            </span>
          </button>
        ) : (
          <div className="mt-2 flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-body font-bold text-ink">مفيش امتحان مسجّل</div>
              <div className="mt-0.5 text-body-sm text-muted-ink">ضيف ميعاد امتحانك وهنحسبلك فاضل كام يوم.</div>
            </div>
            <button
              type="button"
              onClick={() => setExamPanelOpen(true)}
              className="h-8 shrink-0 rounded-lg bg-brand px-3 text-micro font-semibold text-brand-ink cursor-pointer"
            >
              أضف امتحان
            </button>
          </div>
        )}

        {examPanelOpen && (
          <div className="mt-3 border-t border-hair pt-3">
            <ExamCountdown />
          </div>
        )}
      </section>

      {/* ── النهاردة: خط زمني، سطر لكل حصة، من غير كارت ───────────── */}
      <section>
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h2 className="text-micro font-semibold text-muted-ink">
            النهاردة
            {plan.today ? ` · ${DAY_LABEL[plan.today] ?? ''}` : ''}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/schedule')}
            className="text-micro font-semibold text-brand cursor-pointer"
          >
            الجدول
          </button>
        </div>

        {plan.items.length > 0 ? (
          <ul className="mt-1">
            {plan.items.map((slot) => (
              <li key={slot.id}>
                <button
                  type="button"
                  onClick={() => navigate('/schedule')}
                  className="flex w-full items-center gap-2.5 py-2 text-start cursor-pointer"
                >
                  <span aria-hidden="true" className="relative flex w-2 shrink-0 self-stretch justify-center">
                    <i className="absolute inset-y-0 w-px bg-hair" />
                    <i className={`relative mt-[9px] h-1.5 w-1.5 rounded-full ring-2 ring-background ${slot.kind.dot}`} />
                  </span>
                  <span dir="ltr" className="tnum w-[3.7rem] shrink-0 whitespace-nowrap text-body-sm font-bold text-ink">
                    {slot.time}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-ink">{slot.course}</span>
                  {slot.place && (
                    <span className="hidden shrink-0 text-micro text-muted-ink min-[350px]:inline">{slot.place}</span>
                  )}
                  <span className={`shrink-0 text-micro font-semibold ${slot.kind.ink}`}>{slot.kind.label}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 px-1 text-body-sm text-muted-ink">
            مفيش محاضرات النهاردة
            {plan.next ? ` · أقرب يوم ${plan.next.day}: ${slotCount(plan.next.count)}` : ''}
          </p>
        )}
      </section>

      {/* ── الأدوات: دوك ٤×٢، سطح واحد ونصف قطر واحد ─────────────── */}
      <section>
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h2 className="text-micro font-semibold text-muted-ink">الأدوات</h2>
          <button
            type="button"
            onClick={() => navigate('/timer')}
            className="flex items-baseline gap-1 text-micro cursor-pointer"
          >
            <span className="text-muted-ink">تركيز اليوم</span>
            {focusMinutes > 0 ? (
              <span className="tnum font-bold text-ink">{focusMinutes.toLocaleString('ar-EG')} دقيقة</span>
            ) : (
              <span className="font-semibold text-brand">لسه مابدأتش · ابدأ</span>
            )}
          </button>
        </div>

        <div className="mt-1.5 grid grid-cols-4 gap-2">
          {tools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => navigate(tool.route)}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-card px-1 py-3 transition-colors active:bg-brand-tint cursor-pointer"
            >
              <tool.icon className="h-[18px] w-[18px] text-brand" />
              <span className="w-full truncate text-center text-micro font-semibold leading-tight text-ink">
                {tool.title}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── حنكش: صف بنفس سطح الدوك ───────────────────────────────── */}
      <button
        type="button"
        onClick={() => navigate('/ai-tutor')}
        className="flex w-full items-center gap-3 rounded-2xl bg-card px-4 py-3 text-start transition-colors active:bg-brand-tint cursor-pointer"
      >
        <MessageSquare className="h-4 w-4 shrink-0 text-brand" />
        <span className="min-w-0 flex-1">
          <span className="block text-body-sm font-semibold text-ink">اسأل حنكش</span>
          <span className="mt-0.5 block truncate text-micro text-muted-ink">شرح أي محاضرة أو مسألة في ثانية</span>
        </span>
        <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-muted-ink" />
      </button>

      {/* ── إعلانات وتدريبات: قايمة مضغوطة في آخر الصفحة ──────────── */}
      {(announcements.length > 0 || trainings.length > 0) && (
        <section>
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h2 className="text-micro font-semibold text-muted-ink">إعلانات وتدريبات</h2>
            <button
              type="button"
              onClick={() => setFeedOpen((v) => !v)}
              className="text-micro font-semibold text-brand cursor-pointer"
            >
              {feedOpen ? 'أقل' : 'شوف الكل'}
            </button>
          </div>

          {feedOpen && (
            <div className="mt-1.5 flex items-center gap-0.5 px-1">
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
          )}

          <div className="mt-1 divide-y divide-hair border-y border-hair">
            {trainings.map((t) => {
              const when = whenLabel(t.starts_at);
              const clock = timeRangeLabel(t.starts_at, t.ends_at);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate('/trainings')}
                  className="flex w-full items-start gap-2.5 py-2 text-start cursor-pointer"
                >
                  <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-sm font-semibold leading-snug text-ink">{t.title}</span>
                    <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">
                      {KIND_LABELS[t.kind]} · {when}
                      {clock ? ` · ${clock}` : ''}
                      {t.location ? ` · ${t.location}` : ''}
                    </span>
                  </span>
                  <ChevronLeft className="mt-0.5 h-3 w-3 shrink-0 text-muted-ink" />
                </button>
              );
            })}

            <AnimatePresence initial={false}>
              {visibleAnnouncements.slice(0, feedOpen ? visibleAnnouncements.length : 2).map((item) => {
                const style = priorityOf(item.priority);
                const IconComp = style.Icon;
                const activeReactions = userReactions[item.id] || [];
                const isOpen = expandedAnnId === item.id;
                const isCommentsOpen = expandedCommentsId === item.id;
                const itemComments = commentsByAnn[item.id] || [];

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedAnnId(isOpen ? null : item.id)}
                      className="flex w-full items-start gap-2.5 py-2 text-start cursor-pointer"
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

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-2.5 pb-3">
                            <p className="text-body-sm leading-relaxed text-sub">{item.message}</p>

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
                                  btn.key === 'like'
                                    ? item.likes_count
                                    : btn.key === 'heart'
                                    ? item.hearts_count
                                    : item.fires_count;
                                const isSelected = activeReactions.includes(btn.key);
                                return (
                                  <button
                                    key={btn.key}
                                    type="button"
                                    onClick={() => void handleToggleReaction(item.id, btn.key)}
                                    title={btn.label}
                                    className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-micro font-semibold cursor-pointer ${
                                      isSelected
                                        ? 'border-brand/40 bg-brand-tint text-brand'
                                        : 'border-hair bg-card text-muted-ink'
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
                                  isCommentsOpen
                                    ? 'border-brand bg-brand text-brand-ink'
                                    : 'border-hair bg-card text-muted-ink'
                                }`}
                              >
                                <MessageSquare className="h-3 w-3" />
                                <span className="tnum">{item.comments_count}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDismissedIds((prev) => [...prev, item.id])}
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
                                  <div className="max-h-48 space-y-1.5 overflow-y-auto">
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
                                          <span className="text-[9px] text-muted-ink">
                                            {formatRelativeTime(c.created_at)}
                                          </span>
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
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </section>
      )}

      {/* ── الأيام الجاية: آخر قسم في الصفحة ──────────────────────── */}
      <div ref={tailProbeRef} aria-hidden="true" className="h-px w-full" />
      <WeekAhead room={tailRoom} />
    </div>
  );
}
