// خطة المذاكرة — التخزين محلي على الجهاز زي باقي التطبيق، مفيش باك إند.
// المهمة مربوطة بمادة من مواد الطالب وبميعادها، مش مجرد سطر في تودو ليست.

import {
  year1MechatronicsCourses,
  year2MechatronicsCourses,
  year3MechatronicsCourses,
  year1RenewableCourses,
  type Course,
} from '../data/collegeData';
import { SCHEDULE_DATA } from '../data/scheduleData';
import { FINALS_PLAN } from '../data/finalsData';
import { readUserExams } from '../components/Home/ExamCountdown';

export const PLAN_KEY = 'dtu-study-plan-v1';
export const PLAN_VERSION = 1;
/** المفتاح القديم — بنرحّل منه مرة واحدة بدل ما مهامه تضيع. */
const LEGACY_KEY = 'dtu_study_tasks_v2';

export type TaskKind = 'lecture' | 'section' | 'sheet' | 'review' | 'exam' | 'project';

export const KIND_ORDER: TaskKind[] = ['review', 'sheet', 'lecture', 'section', 'exam', 'project'];

export const KIND_LABEL: Record<TaskKind, string> = {
  lecture: 'محاضرة',
  section: 'سكشن',
  sheet: 'شيت',
  review: 'مراجعة',
  exam: 'امتحان',
  project: 'مشروع',
};

export interface PlanTask {
  id: string;
  title: string;
  /** معرّف المادة من collegeData، أو '' لمهمة عامة */
  courseId: string;
  kind: TaskKind;
  /** الوقت المخطط بالدقايق */
  minutes: number;
  /** يوم المهمة YYYY-MM-DD */
  date: string;
  done: boolean;
  /** YYYY-MM-DD — اليوم اللي اتقفلت فيه */
  doneAt?: string;
  createdAt: string;
  /** كام مرة اتأجلت */
  moved?: number;
}

export interface PlanState {
  v: number;
  tasks: PlanTask[];
  /** هدف المهام في اليوم */
  dailyTarget: number;
  /** هدف المهام في الأسبوع */
  weeklyTarget: number;
}

export const DEFAULT_PLAN: PlanState = {
  v: PLAN_VERSION,
  tasks: [],
  dailyTarget: 4,
  weeklyTarget: 16,
};

/* ── التواريخ ────────────────────────────────────────────────────────
   كل حسابات الأيام بالتوقيت المحلي، والمفتاح نص YYYY-MM-DD.          */

export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}

export function addDays(key: string, n: number): string {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** عدد الأيام من b إلى a (a - b). */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDay(a).getTime() - parseDay(b).getTime()) / 86400000);
}

/** الأسبوع الدراسي في مصر يبدأ السبت. */
export function weekStart(key: string = dayKey()): string {
  const d = parseDay(key);
  const offset = (d.getDay() + 1) % 7; // السبت = 0
  return addDays(key, -offset);
}

export function weekDays(key: string = dayKey()): string[] {
  const start = weekStart(key);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const DAY_SHORT = ['حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'];

export function dayName(key: string, short = false): string {
  const d = parseDay(key);
  return (short ? DAY_SHORT : DAY_NAMES)[d.getDay()];
}

export function dayNumber(key: string): number {
  return parseDay(key).getDate();
}

/** رقم اليوم بأرقام عربية، زي باقي التطبيق. */
export function dayNumberAr(key: string): string {
  return dayNumber(key).toLocaleString('ar-EG');
}

const MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export function monthName(key: string): string {
  return MONTHS[parseDay(key).getMonth()];
}

/** «النهاردة» / «بكرة» / «السبت 27 ديسمبر» */
export function dayLabel(key: string, today: string = dayKey()): string {
  const diff = daysBetween(key, today);
  if (diff === 0) return 'النهاردة';
  if (diff === 1) return 'بكرة';
  if (diff === -1) return 'امبارح';
  return `${dayName(key)} ${dayNumberAr(key)} ${monthName(key)}`;
}

export function weekRangeLabel(key: string = dayKey()): string {
  const days = weekDays(key);
  const first = days[0];
  const last = days[6];
  return `${dayNumberAr(first)} – ${dayNumberAr(last)} ${monthName(last)}`;
}

/* ── المواد ────────────────────────────────────────────────────────── */

export interface Subject {
  id: string;
  name: string;
  short: string;
}

/** أسماء قصيرة للشرائح — الاسم الرسمي طويل ومش بيتقرا في شريحة على الموبايل. */
const SHORT_NAME: Record<string, string> = {
  'pneumatics-hydraulics': 'هيدروليك',
  'matlab-mechatronics': 'Matlab',
  'material-selection': 'اختيار المواد',
  'pc-control-basics': 'تحكم بالحاسبات',
  plc: 'PLC',
  'pcb-workshops': 'PCB',
  'electromechanical-maintenance': 'صيانة كهروميكانيكية',
  'capstone-design': 'كابستون',
  'mechatronics-for-technicians': 'ميكاترونكس للفنيين',
  'manufacturing-technology-elective': 'تكنولوجيا التصنيع',
  'entrepreneurship-projects': 'ريادة أعمال',
};

/** الاسم اللاتيني اللي بين قوسين هو اللي الطلبة بينادوا بيه المادة (PLC / Matlab). */
function shortName(course: Course): string {
  if (SHORT_NAME[course.id]) return SHORT_NAME[course.id];
  const latin = course.name.match(/\(([A-Za-z][^)]*)\)/);
  if (latin) return latin[1].trim();
  const words = course.name.replace(/\([^)]*\)/g, '').trim().split(/\s+/);
  return words.slice(0, 2).join(' ');
}

function courseMapFor(yearId?: string | null, deptId?: string | null): Record<string, Course[]> | null {
  if (deptId === 'renewable' && yearId === 'year1') return year1RenewableCourses;
  if (deptId !== 'mechatronics') return null;
  if (yearId === 'year1') return year1MechatronicsCourses;
  if (yearId === 'year2') return year2MechatronicsCourses;
  if (yearId === 'year3') return year3MechatronicsCourses;
  return null;
}

export function subjectsFor(yearId?: string | null, deptId?: string | null): Subject[] {
  const map = courseMapFor(yearId, deptId);
  if (!map) return [];
  // الترم الحالي هو الأول — الترم التاني بيتفتح لما يبدأ.
  return (map.semester1 ?? []).map((course) => ({
    id: course.id,
    name: course.name,
    short: shortName(course),
  }));
}

/* ── الامتحانات ────────────────────────────────────────────────────── */

export interface UpcomingExam {
  id: string;
  course: string;
  courseId: string;
  /** YYYY-MM-DD */
  date: string;
  daysLeft: number;
  hall?: string;
  /** من 10 لـ 3، بصيغة 24 ساعة */
  start?: string;
  end?: string;
  halls?: string;
}

function normalize(text: string): string {
  return text
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase();
}

/** بنوصّل اسم الامتحان بمادة من مواد الطالب عشان خطة الاستعداد تعرف تبني على إيه. */
export function matchSubject(subjects: Subject[], examName: string): Subject | null {
  const target = normalize(examName);
  const exact = subjects.find((s) => target.includes(normalize(s.short)) || normalize(s.name) === target);
  if (exact) return exact;
  const loose = subjects.find((s) => {
    const words = normalize(s.name).split(/\s+/).filter((w) => w.length > 3);
    return words.some((w) => target.includes(w));
  });
  return loose ?? null;
}

/** امتحاناته هو: خطة الامتحانات الرسمية + اللي ضافه بنفسه في الرئيسية. */
export function upcomingExams(
  yearId?: string | null,
  deptId?: string | null,
  subjects: Subject[] = [],
  today: string = dayKey()
): UpcomingExam[] {
  const fromPlan = FINALS_PLAN.filter(
    (exam) => (!exam.yearId || exam.yearId === yearId) && (!exam.deptId || exam.deptId === deptId)
  ).map((exam) => ({
    id: exam.id,
    course: exam.course,
    courseId: matchSubject(subjects, exam.course)?.id ?? '',
    date: exam.date,
    hall: exam.hall,
    start: exam.start,
    end: exam.end,
    halls: exam.halls,
  }));

  const fromUser = readUserExams().map((exam) => ({
    id: exam.id,
    course: exam.name,
    courseId: matchSubject(subjects, exam.name)?.id ?? '',
    date: exam.date,
    hall: undefined as string | undefined,
  }));

  return [...fromPlan, ...fromUser]
    .map((exam) => ({ ...exam, daysLeft: daysBetween(exam.date, today) }))
    .filter((exam) => exam.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

/* ── التخزين ───────────────────────────────────────────────────────── */

function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function makeTask(partial: Omit<PlanTask, 'id' | 'done' | 'createdAt'>): PlanTask {
  return { ...partial, id: newId(), done: false, createdAt: new Date().toISOString() };
}

function sanitizeTask(raw: unknown): PlanTask | null {
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Record<string, unknown>;
  const title = String(t.title ?? '').trim();
  if (!title) return null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(t.date)) ? String(t.date) : dayKey();
  const kind = (KIND_ORDER as string[]).includes(String(t.kind)) ? (t.kind as TaskKind) : 'review';
  return {
    id: String(t.id ?? newId()),
    title,
    courseId: String(t.courseId ?? ''),
    kind,
    minutes: Math.min(600, Math.max(5, Number(t.minutes) || 45)),
    date,
    done: Boolean(t.done),
    doneAt: typeof t.doneAt === 'string' ? t.doneAt : undefined,
    createdAt: String(t.createdAt ?? new Date().toISOString()),
    moved: Number(t.moved) || undefined,
  };
}

/** ترحيل القائمة القديمة (v2): عنوان + تصنيف + «النهاردة/بكرة/لاحقاً». */
function fromLegacy(): PlanTask[] {
  try {
    const raw = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const today = dayKey();
    return raw
      .map((item) => {
        const old = item as Record<string, unknown>;
        const due = String(old.dueDate ?? 'today');
        const category = String(old.category ?? 'lecture');
        const kind: TaskKind =
          category === 'section' ? 'section'
          : category === 'quiz' ? 'exam'
          : category === 'sheetsolution' ? 'sheet'
          : category === 'urgent' ? 'review'
          : 'lecture';
        return sanitizeTask({
          title: old.title,
          courseId: '',
          kind,
          minutes: 45,
          date: due === 'tomorrow' ? addDays(today, 1) : due === 'upcoming' ? addDays(today, 3) : today,
          done: old.completed,
          doneAt: old.completed ? today : undefined,
        });
      })
      .filter((task): task is PlanTask => task !== null);
  } catch {
    return [];
  }
}

export function loadPlan(): PlanState {
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const tasks = Array.isArray(parsed.tasks)
        ? parsed.tasks.map(sanitizeTask).filter((task): task is PlanTask => task !== null)
        : [];
      return {
        v: PLAN_VERSION,
        tasks,
        dailyTarget: clampTarget(parsed.dailyTarget, 4, 1, 12),
        weeklyTarget: clampTarget(parsed.weeklyTarget, 16, 3, 60),
      };
    }
  } catch {
    /* بيانات بايظة = خطة جديدة */
  }

  const migrated = fromLegacy();
  const state: PlanState = { ...DEFAULT_PLAN, tasks: migrated };
  if (migrated.length > 0) {
    savePlan(state);
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      /* ignore */
    }
  }
  return state;
}

function clampTarget(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function savePlan(state: PlanState): void {
  try {
    localStorage.setItem(PLAN_KEY, JSON.stringify({ ...state, v: PLAN_VERSION }));
  } catch {
    /* التخزين مقفول — الصفحة تكمل بالحالة في الذاكرة */
  }
}

/* ── الحسابات ──────────────────────────────────────────────────────── */

export function tasksOn(tasks: PlanTask[], date: string): PlanTask[] {
  return tasks
    .filter((task) => task.date === date)
    .sort((a, b) => Number(a.done) - Number(b.done) || a.createdAt.localeCompare(b.createdAt));
}

export function minutesOf(tasks: PlanTask[]): number {
  return tasks.reduce((sum, task) => sum + task.minutes, 0);
}

/** أيام فيها مهمة واحدة على الأقل اتقفلت. */
export function doneDays(tasks: PlanTask[]): Set<string> {
  const days = new Set<string>();
  for (const task of tasks) {
    if (task.done && task.doneAt) days.add(task.doneAt.slice(0, 10));
  }
  return days;
}

/** سلسلة الأيام المتصلة — بتقف عند أول يوم فاضي. */
export function streakOf(tasks: PlanTask[], today: string = dayKey()): number {
  const days = doneDays(tasks);
  let cursor = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function bestStreakOf(tasks: PlanTask[]): number {
  const days = [...doneDays(tasks)].sort();
  let best = 0;
  let run = 0;
  let prev = '';
  for (const day of days) {
    run = prev && daysBetween(day, prev) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

/* ── القوالب ─────────────────────────────────────────────────────────
   القوالب بتقرا من جدول الكلية ومواعيد الامتحانات الحقيقية، مش من نص   */

export type DraftTask = Omit<PlanTask, 'id' | 'done' | 'createdAt'>;

const SCHEDULE_DAY: Record<number, string> = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
};

function existingKeys(tasks: PlanTask[]): Set<string> {
  return new Set(tasks.map((task) => `${task.date}|${task.title.trim()}`));
}

/**
 * أسبوع عادي: مذاكرة كل محاضرة يومها، وحل شيت المادة قبل السكشن بيوم.
 * مبني على جدول سكشن الطالب نفسه، مش خطة عامة.
 * بتبدأ من النهاردة 7 أيام لقدام، عشان لو الطالب فتحها آخر الأسبوع تطلع بحاجة.
 */
export function normalWeekDrafts(
  subjects: Subject[],
  section: number,
  startDate: string,
  tasks: PlanTask[],
  today: string = dayKey()
): DraftTask[] {
  const taken = existingKeys(tasks);
  const drafts: DraftTask[] = [];
  const shortOf = (course: string) => {
    const subject = matchSubject(subjects, course);
    return subject ? subject.short : course;
  };
  const idOf = (course: string) => matchSubject(subjects, course)?.id ?? '';

  const push = (draft: DraftTask) => {
    const key = `${draft.date}|${draft.title}`;
    if (taken.has(key) || daysBetween(draft.date, today) < 0) return;
    taken.add(key);
    drafts.push(draft);
  };

  for (let i = 0; i < 7; i++) {
    const date = addDays(startDate, i);
    const scheduleDay = SCHEDULE_DAY[parseDay(date).getDay()];
    if (!scheduleDay) continue;

    const items = SCHEDULE_DATA.filter(
      (item) =>
        item.day === scheduleDay &&
        (item.type === 'lecture' || !item.sections || item.sections.includes(section))
    );

    for (const item of items) {
      const short = shortOf(item.course);
      if (item.type === 'lecture') {
        push({
          title: `مذاكرة محاضرة ${short}`,
          courseId: idOf(item.course),
          kind: 'review',
          minutes: 45,
          date,
        });
      } else {
        push({
          title: `حل شيت ${short}`,
          courseId: idOf(item.course),
          kind: 'sheet',
          minutes: 60,
          date: addDays(date, -1),
        });
      }
    }
  }

  return drafts;
}

const EXAM_STEPS: Array<{ title: string; kind: TaskKind; minutes: number }> = [
  { title: 'مراجعة المحاضرات', kind: 'review', minutes: 60 },
  { title: 'حل امتحانات سابقة', kind: 'exam', minutes: 60 },
  { title: 'تلخيص النقاط المهمة', kind: 'sheet', minutes: 45 },
  { title: 'مراجعة الشيتات', kind: 'sheet', minutes: 45 },
  { title: 'مراجعة نقاط الضعف', kind: 'review', minutes: 45 },
  { title: 'مراجعة نهائية خفيفة', kind: 'review', minutes: 30 },
];

/** أسبوع الامتحانات: توزيع خطوات المراجعة على الأيام اللي قبل كل امتحان. */
export function examWeekDrafts(
  exams: UpcomingExam[],
  subjects: Subject[],
  tasks: PlanTask[],
  today: string = dayKey()
): DraftTask[] {
  const taken = existingKeys(tasks);
  const drafts: DraftTask[] = [];
  const soon = exams.filter((exam) => exam.daysLeft <= 7);

  for (const exam of soon) {
    const short = subjects.find((s) => s.id === exam.courseId)?.short ?? exam.course.split('—')[0].trim();
    const days = Math.min(6, Math.max(1, exam.daysLeft));
    for (let i = 0; i < days; i++) {
      const step = EXAM_STEPS[i % EXAM_STEPS.length];
      const date = addDays(today, i);
      const title = `${short} · ${step.title}`;
      const key = `${date}|${title}`;
      if (taken.has(key)) continue;
      taken.add(key);
      drafts.push({
        title,
        courseId: exam.courseId,
        kind: step.kind,
        minutes: step.minutes,
        date,
      });
    }
  }

  return drafts;
}

/** خطة استعداد لامتحان واحد: خطوة كل يوم لحد يوم الامتحان. */
export function examPrepDrafts(
  exam: UpcomingExam,
  subjects: Subject[],
  tasks: PlanTask[],
  today: string = dayKey()
): DraftTask[] {
  const taken = existingKeys(tasks);
  const short = subjects.find((s) => s.id === exam.courseId)?.short ?? exam.course.split('—')[0].trim();
  const days = Math.min(7, Math.max(1, exam.daysLeft));
  const drafts: DraftTask[] = [];

  for (let i = 0; i < days; i++) {
    const step = EXAM_STEPS[Math.min(EXAM_STEPS.length - 1, i)];
    const date = addDays(today, i);
    const title = `${short} · ${step.title}`;
    const key = `${date}|${title}`;
    if (taken.has(key)) continue;
    taken.add(key);
    drafts.push({ title, courseId: exam.courseId, kind: step.kind, minutes: step.minutes, date });
  }

  return drafts;
}
