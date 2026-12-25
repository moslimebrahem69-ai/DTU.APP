import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Youtube,
  GraduationCap,
  BookOpen,
  Timer,
  FileCheck2,
  ChevronLeft,
  Sparkles,
  Bell,
  BellRing,
  ArrowLeft,
  MessageSquare,
  FolderKanban,
  Store,
} from 'lucide-react';
import { ExamCountdown, readUserExams, daysLeft } from '../components/Home/ExamCountdown';
import { FINALS_PLAN } from '../data/finalsData';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { firstName as profileFirstName } from '../lib/studentProfile';
import { SCHEDULE_DATA, PERIODS } from '../data/scheduleData';
import { slotKind, placeAddsInfo } from '../data/slotKind';
import { todayFocusMinutes } from '../lib/focusLog';

interface HomeTool {
  id: string;
  title: string;
  icon: typeof BookOpen;
  route: string;
}

/* أدوات الرئيسية — نفس المسارات الموجودة في التطبيق */
const tools: HomeTool[] = [
  { id: 'college', title: 'المقررات', icon: BookOpen, route: '/college' },
  { id: 'ai-tools', title: 'مواقع AI', icon: Sparkles, route: '/ai-tools' },
  { id: 'youtube', title: 'يوتيوب', icon: Youtube, route: '/youtube' },
  { id: 'exams', title: 'الاختبارات', icon: FileCheck2, route: '/exams' },
  { id: 'platforms', title: 'المنصات', icon: GraduationCap, route: '/platforms' },
  { id: 'timer', title: 'المؤقت', icon: Timer, route: '/timer' },
  { id: 'projects', title: 'مشروعي', icon: FolderKanban, route: '/projects' },
  { id: 'directory', title: 'الدليل', icon: Store, route: '/directory' },
];

const DAY_LABEL: Record<string, string> = {
  Monday: 'الأثنين',
  Tuesday: 'الثلاثاء',
  Wednesday: 'الأربعاء',
  Thursday: 'الخميس',
};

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

/**
 * الرئيسية: أربع بلوكات بس — الترحيب، الامتحان، النهاردة، الدوك.
 * مفيش إعلانات ولا جدول أسبوع هنا: صفحة الجدول وصفحة التنبيهات هما اللي بيشيلوهم.
 */
export function Home() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();

  const [examPanelOpen, setExamPanelOpen] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState<number>(() => todayFocusMinutes());
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) return Notification.permission;
    return 'default';
  });
  const tailProbeRef = useRef<HTMLDivElement | null>(null);
  const [tailRoom, setTailRoom] = useState(0);

  const nextExam = useMemo(() => {
    const today = new Date();
    const fromPlan = FINALS_PLAN.filter(
      (e) => (!e.yearId || e.yearId === profile?.yearId) && (!e.deptId || e.deptId === profile?.deptId)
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
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col gap-8 pb-0">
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
          onClick={() => navigate('/updates')}
          aria-label="التنبيهات"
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
                  className="flex w-full items-center gap-2.5 py-3 text-start cursor-pointer"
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

      {/* ── الأدوات: دوك ٣×٣، سطح واحد ونصف قطر واحد. مثبت تحت الصفحة
          عشان اليوم الفاضي ما يسيبش فراغ ميت. ─────────────────────── */}
      <section className="mt-auto">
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

        <div className="mt-2 grid grid-cols-3 gap-2">
          {tools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => navigate(tool.route)}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-card px-1 py-4 transition-colors active:bg-brand-tint cursor-pointer"
            >
              <tool.icon className="h-[18px] w-[18px] text-brand" />
              <span className="w-full truncate text-center text-micro font-semibold leading-tight text-ink">
                {tool.title}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigate('/ai-tutor')}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-card px-1 py-4 transition-colors active:bg-brand-tint cursor-pointer"
          >
            <MessageSquare className="h-[18px] w-[18px] text-brand" />
            <span className="w-full truncate text-center text-micro font-semibold leading-tight text-ink">اسأل حنكش</span>
          </button>
        </div>
        <div ref={tailProbeRef} aria-hidden="true" className="h-px w-full" />
        {tailRoom >= 0 ? null : null}
      </section>
    </div>
  );
}
