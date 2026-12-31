import { readFocusLog } from './focusLog';
import { getAllBest } from './quizProgress';
import { loadPlan } from './studyPlan';
import { getSnapshot as courseProgressSnapshot } from './courseProgress';
import { readOpenedSubjects } from './subjectProgress';

/* ── النقاط والمستويات ──────────────────────────────────────────────────
   كل نقطة هنا جاية من حاجة التطبيق بيسجلها أصلاً على الجهاز، مفيش عدّاد
   جديد بيبدأ من النهاردة: التركيز من سجل التايمر، الكويزات من أحسن نتيجة
   محفوظة، المهام من خطة المذاكرة، المواد من المواد اللي اتفتحت، والدروس
   من تقدّم الكورسات.

   وكل رقم بنقراه هو «أحسن حالة وصلها الطالب» أو عدّاد بيزيد بس — عشان
   النقاط ما تنقصش أبداً: تعلّم درس غلط مش بياخد منك حاجة، وتقفل مهمة
   مش هتتفتح تاني بالنقص. */

export const FOCUS_MINUTES_PER_POINT = 5;
export const QUIZ_BASE_POINTS = 10;
export const QUIZ_POINTS_PER_CORRECT = 2;
export const TASK_POINTS = 5;
export const SUBJECT_POINTS = 3;
export const LESSON_POINTS = 2;

export type PointsLine = {
  id: string;
  label: string;
  /** القاعدة بالعربي زي ما بتتعرض في التطبيق */
  rule: string;
  /** الرقم الخام اللي اتقرا من التخزين */
  count: number;
  /** الرقم الخام بصيغة مقروءة */
  countLabel: string;
  points: number;
};

export type PointsState = {
  total: number;
  lines: PointsLine[];
};

const ar = (n: number) => n.toLocaleString('ar-EG');

/** صفر بالعربي بيتكتب نقطة، ووسط جملة بيبقى مش مفهوم — فبنقول «لسه مفيش». */
const countText = (n: number, text: string) => (n > 0 ? text : 'لسه مفيش');

/* أعلى رقم وصله الطالب في كل مصدر. بنكتبه مرة واحدة وأول قراءة بتاخده من
   السجل الموجود أصلاً، فمش عدّاد بيبدأ من النهاردة — وبيضمن إن النقاط
   ما تنقصش: لو الطالب شال علامة مهمة، أو سجل التركيز اتقصّر، الرقم بيفضل. */
const HIGH_WATER_KEY = 'dtu-points-hw-v1';

type HighWater = Record<string, { p: number; l: string }>;

function readHighWater(): HighWater {
  try {
    const raw = localStorage.getItem(HIGH_WATER_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as HighWater;
  } catch {
    return {};
  }
}

function applyHighWater(lines: PointsLine[]): PointsLine[] {
  const store = readHighWater();
  let changed = false;
  const out = lines.map((line) => {
    const prev = store[line.id];
    const points = Math.max(prev?.p ?? 0, line.points);
    const label = points === line.points ? line.countLabel : (prev?.l ?? line.countLabel);
    if (!prev || prev.p !== points || prev.l !== label) {
      store[line.id] = { p: points, l: label };
      changed = true;
    }
    return { ...line, points, countLabel: label };
  });
  if (changed) {
    try {
      localStorage.setItem(HIGH_WATER_KEY, JSON.stringify(store));
    } catch {
      /* التخزين مقفول: نحسب من السجل الحالي في الجلسة دي بس */
    }
  }
  return out;
}

function focusMinutes(): number {
  return readFocusLog().reduce((sum, entry) => sum + (Number(entry.m) || 0), 0);
}

function quizPoints(): { count: number; score: number; points: number } {
  const best = getAllBest();
  const rows = Object.values(best);
  const score = rows.reduce((sum, row) => sum + (Number(row.score) || 0), 0);
  const points = rows.reduce(
    (sum, row) => sum + QUIZ_BASE_POINTS + QUIZ_POINTS_PER_CORRECT * (Number(row.score) || 0),
    0
  );
  return { count: rows.length, score, points };
}

function lessonCount(): number {
  const progress = courseProgressSnapshot();
  return Object.values(progress).reduce((sum, lessons) => sum + (Array.isArray(lessons) ? lessons.length : 0), 0);
}

/** بتتحسب من التخزين المحلي كله مرة واحدة. */
export function computePoints(): PointsState {
  const minutes = focusMinutes();
  const quizzes = quizPoints();
  const tasks = loadPlan().tasks.filter((task) => task.done).length;
  const subjects = readOpenedSubjects().length;
  const lessons = lessonCount();

  const lines: PointsLine[] = [
    {
      id: 'focus',
      label: 'التركيز',
      rule: `كل ${ar(FOCUS_MINUTES_PER_POINT)} دقايق تركيز = ١ نقطة`,
      count: minutes,
      countLabel: countText(minutes, `${ar(minutes)} دقيقة`),
      points: Math.floor(minutes / FOCUS_MINUTES_PER_POINT),
    },
    {
      id: 'quizzes',
      label: 'الكويزات',
      rule: `كل كويز تحله = ${ar(QUIZ_BASE_POINTS)} نقاط، +${ar(QUIZ_POINTS_PER_CORRECT)} لكل إجابة صح في أحسن نتيجة`,
      count: quizzes.count,
      countLabel: countText(quizzes.count, `${ar(quizzes.count)} كويز · ${ar(quizzes.score)} إجابة صح`),
      points: quizzes.points,
    },
    {
      id: 'tasks',
      label: 'خطة المذاكرة',
      rule: `كل مهمة تخلصها = ${ar(TASK_POINTS)} نقاط`,
      count: tasks,
      countLabel: countText(tasks, `${ar(tasks)} مهمة خلصت`),
      points: tasks * TASK_POINTS,
    },
    {
      id: 'subjects',
      label: 'المواد',
      rule: `كل مادة تفتحها = ${ar(SUBJECT_POINTS)} نقاط`,
      count: subjects,
      countLabel: countText(subjects, `${ar(subjects)} مادة اتفتحت`),
      points: subjects * SUBJECT_POINTS,
    },
    {
      id: 'lessons',
      label: 'دروس الكورسات',
      rule: `كل درس تعلّمه = ${ar(LESSON_POINTS)} نقاط`,
      count: lessons,
      countLabel: countText(lessons, `${ar(lessons)} درس`),
      points: lessons * LESSON_POINTS,
    },
  ];

  const kept = applyHighWater(lines);
  return { total: kept.reduce((sum, line) => sum + line.points, 0), lines: kept };
}

export type Level = { name: string; min: number };

export const LEVELS: Level[] = [
  { name: 'مبتدئ', min: 0 },
  { name: 'مجتهد', min: 100 },
  { name: 'منظّم', min: 250 },
  { name: 'متفوّق', min: 500 },
  { name: 'نجم', min: 900 },
  { name: 'أسطورة', min: 1500 },
];

export type LevelState = {
  index: number;
  level: Level;
  next: Level | null;
  /** نسبة التقدّم من بداية المستوى الحالي للمستوى اللي بعده */
  progress: number;
  toNext: number;
};

export function levelFor(total: number): LevelState {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (total >= LEVELS[i].min) index = i;
  }
  const level = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  if (!next) return { index, level, next: null, progress: 1, toNext: 0 };
  const span = next.min - level.min;
  const done = total - level.min;
  return {
    index,
    level,
    next,
    progress: span > 0 ? Math.max(0, Math.min(1, done / span)) : 0,
    toNext: Math.max(0, next.min - total),
  };
}
