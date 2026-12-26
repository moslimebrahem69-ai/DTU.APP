import {
  year1MechatronicsCourses,
  year1RenewableCourses,
  year2MechatronicsCourses,
  year3MechatronicsCourses,
  type Course,
} from '../data/collegeData';

/**
 * قاعدة واحدة للمواد: كل مادة بتاعة فرقة واحدة وقسم واحد، والطالب بيشوف
 * مواد فرقته وقسمه بس.
 *
 * الجدول تحت هو المصدر الوحيد للحقيقة: كل مجموعة مكتوب عليها فرقتها وقسمها
 * صراحةً، ومفيش أي مجموعة بتتورّث من غيرها. الفرقة أو القسم اللي مالوش مجموعة
 * متحققة بيرجّع فاضي — مش بيرجع مواد قسم تاني ولا سنة تانية عشان «يبان مليان».
 *
 * اللي بيدخل هنا لازم يكون متأكد من مصدر حقيقي (فولدرات الماتريال في درايف).
 * السنة التانية طاقة متجددة، مثلًا، مش موجودة: الفولدر بتاعها فيه ست مواد
 * (تكنولوجيا الطاقة المتجددة، تطبيقات الماكينات، المشروع، تطبيقات النيوماتيك
 * والهيدروليك، إنجليزي، ميكانيكا الموائع) ولسه ماتسجلتش في الكتالوج، فالمادة
 * اللي مش متسجلة مابتظهرش لحد ما تتسجل بمصدرها.
 */

export type SemesterKey = 'semester1' | 'semester2';

export interface SubjectSet {
  yearId: string;
  deptId: string;
  /** الفرقة والقسم اللي المجموعة دي بتاعتهم، ومن فين اتأكدنا. */
  source: string;
  semesters: Record<SemesterKey, Course[]>;
}

const SETS: SubjectSet[] = [
  {
    yearId: 'year1',
    deptId: 'mechatronics',
    source: 'فولدرات ماتريال أولى ميكاترونكس',
    semesters: year1MechatronicsCourses as Record<SemesterKey, Course[]>,
  },
  {
    yearId: 'year1',
    deptId: 'renewable',
    source: 'فولدرات ماتريال أولى طاقة متجددة',
    semesters: year1RenewableCourses as Record<SemesterKey, Course[]>,
  },
  {
    yearId: 'year2',
    deptId: 'mechatronics',
    source: 'فولدرات ماتريال تانية ميكاترونكس',
    semesters: year2MechatronicsCourses as Record<SemesterKey, Course[]>,
  },
  {
    yearId: 'year3',
    deptId: 'mechatronics',
    source: 'فولدرات ماتريال تالتة ميكاترونكس',
    semesters: year3MechatronicsCourses as Record<SemesterKey, Course[]>,
  },
];

const key = (yearId: string | null | undefined, deptId: string | null | undefined) =>
  yearId && deptId ? `${yearId}/${deptId}` : '';

const BY_KEY = new Map(SETS.map((set) => [key(set.yearId, set.deptId), set]));

/** المجموعة المتحققة للفرقة والقسم، أو null. مفيش أي رجوع لمجموعة تانية. */
export function subjectSetFor(
  yearId: string | null | undefined,
  deptId: string | null | undefined
): SubjectSet | null {
  return BY_KEY.get(key(yearId, deptId)) ?? null;
}

/** المواد بتاعة الفرقة والقسم بس؛ فاضي لو مفيش مجموعة متحققة. */
export function subjectsFor(
  yearId: string | null | undefined,
  deptId: string | null | undefined,
  semester: SemesterKey
): Course[] {
  const set = subjectSetFor(yearId, deptId);
  return set ? set.semesters[semester] ?? [] : [];
}

export function hasVerifiedSubjects(
  yearId: string | null | undefined,
  deptId: string | null | undefined
): boolean {
  return subjectSetFor(yearId, deptId) !== null;
}

/** كل المواد المتحققة للفرقة والقسم، من غير تكرار، بترتيب الترمين. */
export function allSubjectsFor(
  yearId: string | null | undefined,
  deptId: string | null | undefined
): Course[] {
  const set = subjectSetFor(yearId, deptId);
  if (!set) return [];
  const seen = new Set<string>();
  return [...(set.semesters.semester1 ?? []), ...(set.semesters.semester2 ?? [])].filter((course) =>
    seen.has(course.id) ? false : (seen.add(course.id), true)
  );
}

/** كل المجموعات المتحققة، للبحث والتدقيق. */
export function verifiedSubjectSets(): SubjectSet[] {
  return SETS;
}
