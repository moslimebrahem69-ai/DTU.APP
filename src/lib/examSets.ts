import { QUIZZES } from '../data/quizzes';
import { MOCKS } from '../data/mocks';
import { EXAM_FILES } from '../data/examFiles';
import { EXAM_BANK } from '../data/examBank';
import { getBest, formatPercent } from './quizProgress';
import { allSubjectsFor } from './subjectScope';

/* ── ترتيب الاختبارات: مادة ← ترم ← مجموعات ──────────────────────────────
   كل سيت بيتحط تحت مادته بترتيب ثابت: كويزات، ميد، تدريبات محاضرات، فاينل.
   الترم ما بيتحددش من الاسم: بيتقرا من كتالوج الفرقة والقسم اللي المادة
   مسجلة فيه، فالسيت اللي مادته مش في الكتالوج ما بيتحطش في ترم واحد
   غلط — بيروح في بلوك «مش مرتبط بمادة» بدل التخمين. */

export type SetKind = 'quiz' | 'midterm' | 'lecture' | 'final' | 'bank';

/* البنك في الآخر: الطالب بيدور على اختبار المادة الأول، وبعدها أسئلة
   الماتريال للتدريب. */
export const KIND_ORDER: SetKind[] = ['quiz', 'midterm', 'lecture', 'final', 'bank'];

export const KIND_LABEL: Record<SetKind, string> = {
  quiz: 'كويزات',
  midterm: 'ميد',
  lecture: 'تدريبات المحاضرات',
  final: 'فاينل',
  bank: 'بنك الأسئلة',
};

export interface CourseSet {
  id: string;
  kind: SetKind;
  title: string;
  subtitle: string;
  chips: string[];
  /** المسار اللي بيفتح السيت جوه التطبيق */
  route?: string;
  /** ملف خارجي (PDF) بيفتح في تاب جديد */
  url?: string;
  best?: string;
}

const ar = (n: number) => n.toLocaleString('ar-EG');

/* الكويزات المخفية (زي كويز 1 اللي بقى نفس أسئلة الميد) مش بتتحسب هنا:
   مش ظاهرة في القسم أصلاً، فما تظهرش في خطة ولا في كارت مادة. */
const allQuizzes = [...QUIZZES];

/* كل السيتات الإلكترونية اللي بتتصحح لوحدها، مع مادتها. */
export interface SetSource {
  id: string;
  kind: SetKind;
  courseId: string | null;
  build: () => CourseSet;
}

function quizSet(quiz: (typeof allQuizzes)[number]): CourseSet {
  const best = getBest(quiz.id);
  const chips = [`${ar(quiz.questions.length)} أسئلة`];
  if (quiz.marksPerQuestion) chips.push(`${ar(quiz.questions.length * quiz.marksPerQuestion)} درجة`);
  return {
    id: quiz.id,
    kind: quiz.kind ?? 'quiz',
    title: quiz.title,
    subtitle: quiz.subtitle,
    chips,
    route: `/exams/quiz/${quiz.id}`,
    best: best ? `${ar(best.score)} من ${ar(best.total)} · ${formatPercent(best.score, best.total)}` : undefined,
  };
}

export const SET_SOURCES: SetSource[] = [
  ...allQuizzes.map((quiz) => ({
    id: quiz.id,
    kind: (quiz.kind ?? 'quiz') as SetKind,
    courseId: quiz.courseId ?? null,
    build: () => quizSet(quiz),
  })),
  ...MOCKS.map((mock) => ({
    id: mock.id,
    kind: 'final' as SetKind,
    courseId: mock.courseId ?? null,
    build: (): CourseSet => ({
      id: mock.id,
      kind: 'final',
      title: mock.title,
      subtitle: mock.subtitle,
      chips: [
        `${ar(mock.marks)} درجة`,
        `${ar(mock.minutes)} دقيقة`,
        `${ar(mock.mcqs.length)} اختيار + ${ar(mock.questions.length)} أسئلة مكتوبة`,
      ],
      route: `/exams/mock/${mock.id}`,
    }),
  })),
  ...EXAM_FILES.filter((file) => file.kind2 && file.kind2 !== 'review').map((file) => ({
    id: file.id,
    kind: (file.kind2 === 'final' ? 'final' : file.kind2 === 'midterm' ? 'midterm' : file.kind2 === 'lecture' ? 'lecture' : 'quiz') as SetKind,
    courseId: file.courseId ?? null,
    build: (): CourseSet => ({
      id: file.id,
      kind: 'quiz',
      title: file.title,
      subtitle: file.note,
      chips: ['ملف PDF'],
      url: file.url,
    }),
  })),
];

/* ترتيب ثابت: النوع الأول (كويزات، ميد، تدريبات، فاينل)، وجوه النوع بترتيب
   الإدخال — فاختبار محاضرة 1 بيجي قبل 2 وقبل 10، مش بترتيب الحروف. */
const byKind = (a: CourseSet, b: CourseSet) =>
  KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind);

/** سيتات مادة واحدة بترتيبها: كويزات، ميد، تدريبات، فاينل. */
export function setsForCourse(courseId: string | null | undefined): CourseSet[] {
  if (!courseId) return [];
  return SET_SOURCES.filter((s) => s.courseId === courseId)
    .map((s) => s.build())
    .sort(byKind);
}

/** مجموعات السيتات لمادة، جاهزة للعرض: كل مجموعة بعنوانها وترتيبها. */
export function groupedSetsForCourse(courseId: string | null | undefined) {
  const sets = setsForCourse(courseId);
  return KIND_ORDER.map((kind) => ({
    kind,
    label: KIND_LABEL[kind],
    sets: sets.filter((s) => s.kind === kind),
  })).filter((group) => group.sets.length > 0);
}

/** سيتات بنك الأسئلة لمادة: أسئلة الماتريال بتتحط جوه مادتها جنب
 *  اختباراتها، مش في قسم منفصل في آخر الصفحة. */
export function bankSetsForCourse(courseId: string | null | undefined): CourseSet[] {
  if (!courseId) return [];
  return EXAM_BANK.filter((subject) => subject.courseId === courseId).map((subject) => ({
    id: `bank-${subject.id}`,
    kind: 'bank' as SetKind,
    title: subject.name,
    subtitle: subject.source,
    chips: [`${ar(subject.count)} سؤال`],
    route: `/exams/bank/${subject.id}`,
  }));
}

/** عدد السيتات الإلكترونية لكل مادة، للعرض في كارت المادة. */
export function setCountForCourse(courseId: string | null | undefined): number {
  return setsForCourse(courseId).length;
}

/** السيتات اللي مادتها مش مسجلة في كتالوج الفرقة والقسم: بتظهر في مكان
 *  واضح باسمها، وما بتتحطش في ترم على التخمين. */
export function unassignedSets(yearId: string | null | undefined, deptId: string | null | undefined): CourseSet[] {
  const known = new Set(allSubjectsFor(yearId, deptId).map((course) => course.id));
  return SET_SOURCES.filter((s) => !s.courseId || !known.has(s.courseId))
    .map((s) => s.build())
    .sort(byKind);
}

/** ملفات المراجعة (مش اختبارات) لمادة. */
export function reviewFilesForCourse(courseId: string | null | undefined) {
  return EXAM_FILES.filter((file) => file.courseId === courseId && file.kind2 === 'review');
}
