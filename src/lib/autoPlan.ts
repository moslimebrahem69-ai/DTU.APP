import { FINALS_PLAN } from '../data/finalsData';
import { setsForCourse, type CourseSet } from './examSets';
import { getAllBest } from './quizProgress';
import { allSubjectsFor } from './subjectScope';
import { daysLeft } from '../components/Home/ExamCountdown';

/* ── خطة النهاردة ────────────────────────────────────────────────────────
   مش قايمة بيكتبها الطالب: بتتحسب كل مرة من حاجتين التطبيق عارفهم أصلاً —
   مواعيد امتحانات الترم، واللي الطالب عمله (اختبارات اتحلّت ونتايجها).
   امتحان بيعدّي بيخرج لوحده، واللي بعده بياخد مكانه، والاختبار اللي اتحل
   صح بيبعد من الأول. مفيش تخزين ومفيش صيانة.

   مفيش نصايح مذاكرة ولا تقديرات وقت: كل بند هو مادة حقيقية بتفتح على طول —
   اختبار إلكتروني أو محاضرة من مواد المادة. */

export type PlanItemKind = 'test' | 'lecture';

export interface PlanItem {
  id: string;
  kind: PlanItemKind;
  title: string;
  /** سبب وجود البند: امتحان المادة إمتى، أو إنه أضعف حاجة عنده */
  why: string;
  courseName: string;
  route: string;
  daysLeft: number;
  /** للترتيب بس */
  priority: number;
}

const ar = (n: number) => n.toLocaleString('ar-EG');

function passed(date: string, end: string | undefined, now: Date): boolean {
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = (end || '23:59').split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, h || 0, min || 0).getTime() < now.getTime();
}

function daysText(n: number): string {
  if (n === 0) return 'امتحانها النهاردة';
  if (n === 1) return 'امتحانها بكرة';
  if (n === 2) return 'امتحانها بعد بكرة';
  return `فاضل ${ar(n)} أيام على امتحانها`;
}

/** خطة النهاردة: ٣ بنود بالكتير، من أقرب امتحان لحد ما يكمّل. */
export function dailyPlanItems(
  yearId: string | null | undefined,
  deptId: string | null | undefined,
  now: Date = new Date(),
  max = 3
): PlanItem[] {
  if (!yearId || !deptId) return [];

  const courses = allSubjectsFor(yearId, deptId);
  const byId = new Map(courses.map((c) => [c.id, c]));
  const best = getAllBest();

  /* الامتحانات الجاية بس، الأقرب الأول. */
  const exams = FINALS_PLAN.filter(
    (e) => (!e.yearId || e.yearId === yearId) && (!e.deptId || e.deptId === deptId)
  )
    .filter((e) => !passed(e.date, e.end, now))
    .map((e) => ({ ...e, n: daysLeft(e.date, now) }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const items: PlanItem[] = [];
  const seen = new Set<string>();

  for (const exam of exams) {
    const course = exam.courseId ? byId.get(exam.courseId) : undefined;
    if (!course) continue;

    /* كل سيتات المادة: اللي لسه ما جربهوش الأول، وبعدهم الأقل نتيجة. */
    const sets = setsForCourse(course.id)
      .map((set: CourseSet) => {
        const b = best[set.id];
        return { set, pct: b && b.total ? Math.round((b.score / b.total) * 100) : -1 };
      })
      .sort((a, b) => {
        if (a.pct === -1 && b.pct === -1) return 0;
        if (a.pct === -1) return -1;
        if (b.pct === -1) return 1;
        return a.pct - b.pct;
      });

    for (const { set, pct } of sets) {
      if (items.length >= max) break;
      if (seen.has(set.id)) continue;
      seen.add(set.id);
      items.push({
        id: set.id,
        kind: 'test',
        title: set.title,
        why: pct === -1 ? daysText(exam.n) : `${daysText(exam.n)} · نتيجتك ${ar(pct)}٪`,
        courseName: course.name,
        route: set.route ?? `/college#course-${course.id}`,
        daysLeft: exam.n,
        priority: exam.n * 10 + (pct === -1 ? 0 : pct / 100),
      });
    }

    /* لو المادة مالهاش اختبارات كفاية، البند اللي بعدها محاضراتها نفسها. */
    if (items.length < max) {
      const lectures = course.materials.filter((m) => m.type === 'lectures');
      if (lectures.length > 0 && !seen.has(`lec-${course.id}`)) {
        seen.add(`lec-${course.id}`);
        items.push({
          id: `lec-${course.id}`,
          kind: 'lecture',
          title: `محاضرات ${course.name}`,
          why: daysText(exam.n),
          courseName: course.name,
          route: `/college#course-${course.id}`,
          daysLeft: exam.n,
          priority: exam.n * 10 + 5,
        });
      }
    }

    if (items.length >= max) break;
  }

  return items.slice(0, max);
}

/** أقرب امتحان واسم المادة بتاعته، للعنوان. */
export function nextExamCourse(
  yearId: string | null | undefined,
  deptId: string | null | undefined,
  now: Date = new Date()
): { course: string; date: string; n: number } | null {
  if (!yearId || !deptId) return null;
  const next = FINALS_PLAN.filter(
    (e) => (!e.yearId || e.yearId === yearId) && (!e.deptId || e.deptId === deptId)
  )
    .filter((e) => !passed(e.date, e.end, now))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  if (!next) return null;
  return { course: next.course, date: next.date, n: daysLeft(next.date, now) };
}
