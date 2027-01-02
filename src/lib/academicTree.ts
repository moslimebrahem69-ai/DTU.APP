import {
  year1MechatronicsCourses,
  year1RenewableCourses,
  year2MechatronicsCourses,
  year3MechatronicsCourses,
} from '../data/collegeData';
import { MATERIAL_FOLDERS } from '../data/materialFolders';

/* ── الشجرة الأكاديمية ──────────────────────────────────────────────────────
   مصدرها كتالوج التطبيق نفسه (collegeData) وفهرس فولدرات الماتريال، مش قايمة
   تانية بتتحدّث لوحدها. أي مادة في الكتالوج بتظهر هنا بعدد فولدراتها وأنواع
   الماتريال الناقصة، والقسم اللي لسه من غير مواد بيبان بقسمه وبيقول كده
   صريح بدل ما يتشال. */

export type AcademicSubject = {
  name: string;
  folders: number;
  missing: string[];
};

export type AcademicSemester = { id: string; name: string; subjects: AcademicSubject[] };
export type AcademicYear = { id: string; name: string; semesters: AcademicSemester[] };

export type AcademicFaculty = {
  id: string;
  name: string;
  years: AcademicYear[];
  subjects: number;
  folders: number;
  hasCatalogue: boolean;
};

const MATERIAL_TYPES = ['lectures', 'sections', 'sheets', 'exams', 'notes'] as const;
export const MATERIAL_TYPE_NAMES: Record<string, string> = {
  lectures: 'محاضرات',
  sections: 'سكاشن',
  sheets: 'شيتات',
  exams: 'امتحانات سابقة',
  notes: 'ملخصات',
};

const DEPARTMENTS: Array<{ id: string; name: string }> = [
  { id: 'mechatronics', name: 'ميكاترونكس' },
  { id: 'hvac', name: 'تبريد وتكييف' },
  { id: 'autotronics', name: 'أوتوترونكس' },
  { id: 'manufacturing', name: 'اسطمبات وتصنيع' },
  { id: 'renewable', name: 'طاقة متجددة' },
  { id: 'it', name: 'تكنولوجيا المعلومات' },
];

const GROUPS: Array<{ deptId: string; yearId: string; yearName: string; data: Record<string, Array<{ name: string; materials?: Array<{ type: string; url: string }> }>> }> = [
  { deptId: 'mechatronics', yearId: 'year1', yearName: 'الفرقة الأولى', data: year1MechatronicsCourses as never },
  { deptId: 'renewable', yearId: 'year1', yearName: 'الفرقة الأولى', data: year1RenewableCourses as never },
  { deptId: 'mechatronics', yearId: 'year2', yearName: 'الفرقة الثانية', data: year2MechatronicsCourses as never },
  { deptId: 'mechatronics', yearId: 'year3', yearName: 'الفرقة الثالثة', data: year3MechatronicsCourses as never },
];

const SEMESTER_NAMES: Record<string, string> = { semester1: 'الترم الأول', semester2: 'الترم الثاني' };

const FOLDER_COUNT = new Map<string, number>();
for (const folder of MATERIAL_FOLDERS) {
  const key = `${folder.deptId}|${folder.courseName}`;
  FOLDER_COUNT.set(key, (FOLDER_COUNT.get(key) ?? 0) + 1);
}

export function buildAcademicTree(): AcademicFaculty[] {
  return DEPARTMENTS.map((dept) => {
    const groups = GROUPS.filter((g) => g.deptId === dept.id);
    const years: AcademicYear[] = [];
    let subjects = 0;
    let folders = 0;

    for (const group of groups) {
      for (const [semKey, courses] of Object.entries(group.data)) {
        const rows: AcademicSubject[] = courses.map((course) => {
          const mats = course.materials ?? [];
          const withFolder = mats.filter((m) => /folders\//.test(m.url)).map((m) => m.type);
          const missing = MATERIAL_TYPES.filter((t) => !withFolder.includes(t)).map((t) => MATERIAL_TYPE_NAMES[t]);
          subjects += 1;
          folders += FOLDER_COUNT.get(`${dept.id}|${course.name}`) ?? 0;
          return { name: course.name, folders: withFolder.length, missing };
        });

        let year = years.find((y) => y.id === group.yearId);
        if (!year) {
          year = { id: group.yearId, name: group.yearName, semesters: [] };
          years.push(year);
        }
        year.semesters.push({ id: semKey, name: SEMESTER_NAMES[semKey] ?? semKey, subjects: rows });
      }
    }

    years.sort((a, b) => a.id.localeCompare(b.id));
    return {
      id: dept.id,
      name: dept.name,
      years,
      subjects,
      folders,
      hasCatalogue: years.length > 0,
    };
  });
}

export const UNIVERSITIES = [
  {
    id: 'dtu',
    name: 'الكلية التكنولوجية — DTU',
    note: 'المصدر الوحيد للهيكل: كتالوج المواد في التطبيق',
  },
];
