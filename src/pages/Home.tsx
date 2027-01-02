const Hinkish = lazy(() => import('../components/Home/Hinkish').then((m) => ({ default: m.Hinkish })));
import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HankashDock } from '../components/Home/HankashDock';
import {
  Youtube,
  GraduationCap,
  BookOpen,
  ListChecks,
  Timer,
  FileCheck2,
  ChevronLeft,
  Sparkles,
  Bell,
  BellRing,
  ArrowLeft,
  FolderKanban,
  Store,
  PlayCircle,
} from 'lucide-react';
import { readUserExams, daysLeft, EXAMS_CHANGED_EVENT } from '../components/Home/ExamCountdown';
import { dailyPlanItems } from '../lib/autoPlan';
import { LevelBadge } from '../components/Home/LevelBadge';
import { computePoints, levelFor } from '../lib/points';
import { titleFor } from '../lib/rewards';
import { FINALS_PLAN } from '../data/finalsData';
import { postOfDay } from '../data/motivation';
import { AuthorAvatar } from '../components/Motivation/AuthorAvatar';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { firstName as profileFirstName } from '../lib/studentProfile';
import { SCHEDULE_DATA, PERIODS } from '../data/scheduleData';
import { slotKind, placeAddsInfo } from '../data/slotKind';
import { todayFocusMinutes } from '../lib/focusLog';
import { allSubjectsFor } from '../lib/subjectScope';
import { Stagger } from '../components/Common/Stagger';


interface HomeTool {
  id: string;
  title: string;
  icon: typeof BookOpen;
  route: string;
}

/* أدوات الرئيسية — نفس المسارات الموجودة في التطبيق */
const tools: HomeTool[] = [
  { id: 'college', title: 'الماتريال', icon: BookOpen, route: '/college' },
  { id: 'ai-tools', title: 'مواقع AI', icon: Sparkles, route: '/ai-tools' },
  { id: 'youtube', title: 'يوتيوب', icon: Youtube, route: '/youtube' },
  { id: 'exams', title: 'الاختبارات', icon: FileCheck2, route: '/exams' },
  { id: 'platforms', title: 'المنصات', icon: GraduationCap, route: '/platforms' },
  { id: 'timer', title: 'المؤقت', icon: Timer, route: '/timer' },
  { id: 'projects', title: 'مشروعي', icon: FolderKanban, route: '/projects' },
  { id: 'directory', title: 'الدليل', icon: Store, route: '/directory' },
];

/* أنواع مواد المادة بلغة الطالب، للشرايب اللي على كارت الامتحان. */
const MATERIAL_LABEL: Record<string, string> = {
  lectures: 'محاضرات',
  sections: 'سكاشن',
  sheets: 'شيتات',
  exams: 'امتحانات سابقة',
  notes: 'ملخصات',
};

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

/* أول فتح: هل الطالب جرب حنكش قبل كده؟ بنقرا المحادثات المحفوظة
   على الجهاز نفسه، من غير أي طلب للسيرفر. */
const HINT_KEY = 'dtu-hanaksh-hint-v1';

function askedHanakshBefore(): boolean {
  try {
    if (localStorage.getItem(HINT_KEY) === '1') return true;
    const raw = localStorage.getItem('dtu-chat-threads-v1');
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Record<string, Array<{ sender?: string }>>;
    return Object.values(parsed).some(
      (list) => Array.isArray(list) && list.some((m) => m?.sender === 'user')
    );
  } catch {
    return false;
  }
}

/** امتحان النهاردة بيتقفل بعد آخر الفترة (3:00 م)، مش بعد نص الليل. */
function examPassed(date: string, end?: string, now = new Date()): boolean {
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = (end || '23:59').split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, h || 0, min || 0).getTime() < now.getTime();
}

/**
 * الرئيسية: أربع بلوكات بس — الترحيب، الامتحان، النهاردة، الدوك.
 * مفيش إعلانات ولا جدول أسبوع هنا: صفحة الجدول وصفحة التنبيهات هما اللي بيشيلوهم.
 */
export function Home() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();

  /* بيتزوّد لما الطالب يضيف أو يحذف امتحان، فكارت «أقرب امتحان» بيتحسب تاني
     على طول بدل ما يستنى reload. */
  const [examsVersion, setExamsVersion] = useState(0);
  /* دقّة الساعة: الشاشة المفتوحة لازم تعرف إن امتحان خلص من غير ريفريش. */
  const [nowTick, setNowTick] = useState(0);
  const [focusMinutes, setFocusMinutes] = useState<number>(() => todayFocusMinutes());
  /* إرشاد أول فتح: سطر واحد واختيارين، وبيختفي أول ما الطالب
     يسأل حنكش أو يلمس واحد منهم. */
  const [showHint, setShowHint] = useState<boolean>(() => !askedHanakshBefore());
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) return Notification.permission;
    return 'default';
  });

  useEffect(() => {
    const refresh = () => setExamsVersion((v) => v + 1);
    window.addEventListener(EXAMS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(EXAMS_CHANGED_EVENT, refresh);
  }, []);

  /* تكتكة كل دقيقة + كل مرة التطبيق يرجع للشاشة: عدّاد الأيام والامتحان
     اللي بعدّه بيتحسبوا على اللحظة الحالية، مش على لحظة فتح الصفحة. */
  useEffect(() => {
    const tick = () => setNowTick((v) => v + 1);
    const id = window.setInterval(tick, 60_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  /* كل الامتحانات الجاية، محسوبة من التواريخ نفسها في لحظة الرسم: الامتحان
     اللي وقته عدّى بيخرج لوحده، واللي بعده بياخد مكانه من غير أي خطوة من
     الطالب. مفيش قايمة محفوظة لازم حد يحدّثها. */
  const upcomingExams = useMemo(() => {
    const today = new Date();
    const fromPlan = FINALS_PLAN.filter(
      (e) => (!e.yearId || e.yearId === profile?.yearId) && (!e.deptId || e.deptId === profile?.deptId)
    ).map((e) => ({
      id: e.id,
      name: e.course,
      date: e.date,
      hall: e.hall,
      halls: e.halls,
      courseId: e.courseId,
      route: e.route,
      end: e.end,
      n: daysLeft(e.date, today),
    }));
    const fromUser = readUserExams().map((e) => ({
      id: e.id,
      name: e.name,
      date: e.date,
      hall: undefined as string | undefined,
      halls: undefined as string | undefined,
      courseId: undefined as string | undefined,
      route: '/exams',
      end: undefined as string | undefined,
      n: daysLeft(e.date, today),
    }));
    /* امتحان عدّى (ولو النهاردة بعد آخر الفترة) مش من «الجاي» خلاص */
    return [...fromPlan, ...fromUser]
      .filter((e) => e.n >= 0 && !examPassed(e.date, e.end, today))
      .sort((a, b) => a.date.localeCompare(b.date));
    // nowTick: الصفحة المفتوحة بتتحدّث كل دقيقة، فالامتحان اللي خلص بيخرج
    // واللي بعده بيطلع من غير ما الطالب يعمل ريفريش.
  }, [profile?.yearId, profile?.deptId, examsVersion, nowTick]);

  /* خطة النهاردة: بتتحسب من المواعيد والنتايج، مش من قايمة محفوظة. */
  const planItems = useMemo(
    () => dailyPlanItems(profile?.yearId, profile?.deptId, new Date(), 3),
    [profile?.yearId, profile?.deptId, nowTick, examsVersion]
  );

  const nextExam = upcomingExams[0] ?? null;
  const laterExams = upcomingExams.slice(1, 5);
  /* في امتحانات متسجلة لفرقته بس كلها عدّت؟ ده مش «مفيش امتحان مسجّل»،
     ده «خلصت امتحانات الترم». */
  const termExamsDone = useMemo(
    () =>
      upcomingExams.length === 0 &&
      FINALS_PLAN.some(
        (e) => (!e.yearId || e.yearId === profile?.yearId) && (!e.deptId || e.deptId === profile?.deptId)
      ),
    [upcomingExams.length, profile?.yearId, profile?.deptId]
  );

  const plan = useMemo(() => todayPlan(profile?.section ?? 1), [profile?.section]);

  const studentFirstName = useMemo(() => profileFirstName(profile?.fullName ?? ''), [profile?.fullName]);
  const heroTitle = useMemo(() => titleFor(levelFor(computePoints().total).index).title, []);

  const greeting = useMemo(() => {
    /* الساعة بتتقرأ بتوقيت القاهرة مهما كان توقيت الجهاز. */
    const cairoHour = Number(
      new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Africa/Cairo' }).format(new Date())
    );
    if (cairoHour >= 5 && cairoHour < 12) return 'صباح الخير';
    if (cairoHour >= 12 && cairoHour < 18) return 'نهارك سعيد';
    if (cairoHour >= 18 && cairoHour < 24) return 'مساء الخير';
    return 'سهران لسه';
  }, []);

  /* بوست اليوم: نفس الاختيار لكل الناس في نفس اليوم، وبيتغيّر مع نص الليل. */
  const motivation = useMemo(() => postOfDay(), []);

  const todayLabel = useMemo(
    () => new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }),
    []
  );

  /* الاختيارات بتفتح حنكش والسؤال مكتوب جاهز في الخانة، مش بتبعته لوحده. */
  const askHanaksh = (prompt: string) => {
    try {
      localStorage.setItem(HINT_KEY, '1');
    } catch {
      /* التخزين مقفول: الإرشاد يختفي في الجلسة بس */
    }
    setShowHint(false);
    navigate(`/ai-tutor?q=${encodeURIComponent(prompt)}`);
  };

  const examDateLabel = useMemo(() => {
    if (!nextExam) return '';
    const [y, m, d] = nextExam.date.split('-').map(Number);
    const label = new Date(y, m - 1, d).toLocaleDateString('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return label;
  }, [nextExam]);

  /* مواد المادة اللي عليها الامتحان — من الكتالوج المحقّق، مش من الاسم. */
  const examCourse = useMemo(() => {
    const id = nextExam?.courseId;
    if (!id) return null;
    return allSubjectsFor(profile?.yearId, profile?.deptId).find((course) => course.id === id) ?? null;
  }, [nextExam?.courseId, profile?.yearId, profile?.deptId]);

  const examMaterials = useMemo(() => {
    if (!examCourse) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const mat of examCourse.materials) {
      const label = MATERIAL_LABEL[mat.type];
      if (!label || seen.has(label)) continue;
      seen.add(label);
      out.push(label);
      if (out.length === 4) break;
    }
    return out;
  }, [examCourse]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') setFocusMinutes(todayFocusMinutes());
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  return (
    <>
    <Stagger name="home" className="mx-auto w-full max-w-[1080px] space-y-8 pb-14 md:pb-12">
      {/* ── الهيرو: أول حاجة المستخدم بيشوفها، وبتوقيع كل اتجاه ─────── */}
      <section className="dir-hero">
        <div className="dir-hero-main">
          <h1>
            {greeting}
            {studentFirstName ? `، ${studentFirstName}` : ''}
          </h1>
          <p className="dir-title">
            <span aria-hidden="true" className="dir-title-dot" />
            {heroTitle}
          </p>
          <p className="dir-date">{todayLabel}</p>
          <LevelBadge />
        </div>

        <div className="dir-hero-side">
          <span className="dir-mark" aria-hidden="true" />
          <div className="dir-count">
            <span className="dir-count-n tnum">{(plan.items.length || 0).toLocaleString('ar-EG')}</span>
            <span className="dir-count-l">
              {plan.items.length ? 'حصة النهاردة' : 'مفيش حصص النهاردة'}
            </span>
            {plan.items[0] && <span className="dir-count-t tnum" dir="ltr">{plan.items[0].time}</span>}
          </div>
        </div>
      </section>

      {/* ── أول فتح: سطر إرشاد بدل صفحة فاضية ─────────────────── */}
      {showHint && (
        <section className="rounded-2xl border border-hair bg-card px-4 py-3.5">
          <p className="text-body-sm leading-relaxed text-ink">
            تقدر تسأل حنكش في أي مادة، أو ترفع صورة أو PDF من المحاضرة وهو يقراها.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => askHanaksh('اشرحلي موضوع في مادة من موادّي، خطوة خطوة')}
              className="rounded-xl bg-brand-tint px-3 py-2 text-micro font-semibold text-brand cursor-pointer"
            >
              اشرحلي موضوع
            </button>
            <button
              type="button"
              onClick={() => askHanaksh('اعملي 5 أسئلة قصيرة على محاضرة في مادتي، وصححلي إجاباتي')}
              className="rounded-xl bg-brand-tint px-3 py-2 text-micro font-semibold text-brand cursor-pointer"
            >
              اختبرني في مادة
            </button>
          </div>
        </section>
      )}

      {/* ── الهيرو: أقرب امتحان. السطح الوحيد اللي بيرتفع في الصفحة ── */}
      <section className="rounded-2xl border border-brand-hair bg-card px-4 py-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="flex items-baseline gap-1.5 text-micro">
            <span className="font-semibold text-brand">أقرب امتحان</span>
            {nextExam && (
              <span className="tnum font-bold text-ink">
                {nextExam.n === 0
                  ? 'النهاردة'
                  : nextExam.n === 1
                    ? 'فاضل يوم'
                    : nextExam.n === 2
                      ? 'فاضل يومين'
                      : `فاضل ${nextExam.n.toLocaleString('ar-EG')} أيام`}
              </span>
            )}
          </span>
        </div>

        {nextExam ? (
          /* الكارت ده مش تكرار للبانر: البانر بيقول «فاضل كام يوم»، والكارت
             بيقول المادة نفسها — ميعادها وقاعتها وموادها اللي تراجعها. */
          <button
            type="button"
            onClick={() =>
              examCourse ? navigate(`/college#course-${examCourse.id}`) : navigate(nextExam.route || '/exams')
            }
            className="mt-2 w-full text-start cursor-pointer"
          >
            <span className="flex items-start gap-2">
              <span className="min-w-0 flex-1">
                <span className="block line-clamp-2 text-body font-bold leading-snug text-ink">{nextExam.name}</span>
                <span className="mt-0.5 block text-body-sm text-muted-ink">{examDateLabel}</span>
              </span>
              <span className="hidden shrink-0 items-center gap-0.5 pt-0.5 text-micro font-semibold text-brand min-[360px]:flex">
                {examCourse ? 'افتح المادة' : 'راجع'}
                <ArrowLeft className="h-3 w-3" />
              </span>
            </span>
            {examMaterials.length > 0 && (
              <span className="mt-2 flex flex-wrap gap-1.5">
                {examMaterials.map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-hair bg-background px-2 py-0.5 text-[10px] font-semibold text-muted-ink"
                  >
                    {label}
                  </span>
                ))}
              </span>
            )}
          </button>
        ) : (
          <div className="mt-2 flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-body font-bold text-ink">
              {termExamsDone ? 'خلصت امتحانات الترم' : 'مفيش امتحان مسجّل'}
            </div>
              <div className="mt-0.5 text-body-sm text-muted-ink">
                {termExamsDone
                  ? 'مفيش امتحان جاي في الجدول. أول ما ينزل جدول الترم الجديد هيظهر هنا لوحده.'
                  : 'ضيف ميعاد امتحانك وهنحسبلك فاضل كام يوم.'}
              </div>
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

        {/* سطر لكل امتحان جاي: اسم المادة وفاضل كام يوم. مفيش جدول هنا —
            الجدول الكامل مكانه صفحة الجدول. */}
        {laterExams.length > 0 && (
          <ul className="mt-2 border-t border-hair pt-1">
            {laterExams.map((exam) => (
              <li key={exam.id}>
                <button
                  type="button"
                  onClick={() => navigate(exam.route || '/exams')}
                  className="flex w-full items-baseline justify-between gap-3 py-1.5 text-start cursor-pointer"
                >
                  <span className="min-w-0 flex-1 truncate text-body-sm text-sub">{exam.name}</span>
                  <span className="shrink-0 text-micro font-semibold text-ink tnum">
                    {exam.n === 0 ? 'النهاردة' : exam.n === 1 ? 'فاضل يوم' : exam.n === 2 ? 'فاضل يومين' : `فاضل ${exam.n.toLocaleString('ar-EG')} أيام`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── خطة النهاردة: 3 بنود بالكتير، من مواعيد الامتحانات والنتايج ── */}
      {planItems.length > 0 && (
        <section>
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h2 className="text-micro font-semibold text-muted-ink">خطة النهاردة</h2>
            <button
              type="button"
              onClick={() => navigate('/exams')}
              className="text-micro font-semibold text-brand cursor-pointer"
            >
              كل الاختبارات
            </button>
          </div>
          <ul className="mt-1.5 space-y-1.5">
            {planItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => navigate(item.route)}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-hair bg-card px-3 py-2.5 text-start transition-colors hover:border-brand/40 cursor-pointer"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
                    {item.kind === 'test' ? <ListChecks className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-sm font-semibold text-ink">{item.title}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-ink">
                      {item.courseName} · {item.why}
                    </span>
                  </span>
                  <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-muted-ink/60" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── بوست التحفيز: مدخل واضح من الرئيسية لصفحة القراية ────── */}
      <button
        type="button"
        onClick={() => navigate('/motivation')}
        className="group flex w-full items-start gap-3 rounded-2xl border border-brand-hair bg-brand-tint p-3 text-start cursor-pointer transition-colors hover:border-brand/50 sm:p-3.5"
      >
        <AuthorAvatar post={motivation} size={40} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-micro font-semibold text-brand">
            <Sparkles className="h-3.5 w-3.5" />
            بوست التحفيز · {motivation.author.nameAr}
          </span>
          <span className="mt-1 block line-clamp-2 text-body-sm font-bold leading-snug text-ink">
            {motivation.title}
          </span>
          <span className="mt-1 block text-micro text-sub">اقرأ البوست كامل</span>
        </span>
        <ChevronLeft className="mt-1 h-4 w-4 shrink-0 text-brand" />
      </button>

      {/* ── الكورس الجديد: سطر واحد من الرئيسية لحد ما الناس تلاقيه ── */}
      <button
        type="button"
        onClick={() => navigate('/course/robot-learning')}
        className="flex w-full items-center gap-3 rounded-2xl border border-hair bg-card p-3 text-start transition-colors hover:border-brand/40 cursor-pointer"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
          <PlayCircle className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-micro font-semibold text-brand">
            <span className="rounded-md bg-brand/12 px-1.5 py-0.5">جديد</span>
            كورس على المنصة
          </span>
          <span className="mt-0.5 block truncate text-body-sm font-bold text-ink">
            Robot Learning · ETH Zürich
          </span>
        </span>
        <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink" />
      </button>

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
          <Stagger as="ul" name="today" className="mt-1">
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
          </Stagger>
        ) : (
          <p className="mt-1 px-1 text-body-sm text-muted-ink">
            مفيش محاضرات النهاردة
            {plan.next ? ` · أقرب يوم ${plan.next.day}: ${slotCount(plan.next.count)}` : ''}
          </p>
        )}
      </section>

      {/* ── الأدوات: دوك 3×3، سطح واحد ونصف قطر واحد ─────────────── */}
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

        {/* 8 أدوات = شبكة متوازنة في الاتجاهين: 4×2 على الشاشة الكبيرة،
            2×4 على الموبايل. مفيش خانة فاضية في آخر صف. */}
        <Stagger name="dock" className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => navigate(tool.route)}
              className="dock-tile flex flex-col items-center justify-center gap-2 rounded-2xl bg-card px-1 py-4 active:bg-brand-tint lg:py-6 cursor-pointer"
            >
              <tool.icon className="h-[18px] w-[18px] text-brand" />
              <span className="w-full truncate text-center text-micro font-semibold leading-tight text-ink">
                {tool.title}
              </span>
            </button>
          ))}
        </Stagger>

      </section>
    </Stagger>
      {/* حنكش مش أداة من الأدوات ولا سطر تحت الشبكة: وشه عائم في الركن،
          على الرئيسية بس، ولمسة واحدة بتفتح الشات. */}
      <HankashDock />
      <Suspense fallback={null}>
        <Hinkish />
      </Suspense>
    </>
  );
}
