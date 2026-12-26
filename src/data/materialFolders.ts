import {
  year1MechatronicsCourses,
  year1RenewableCourses,
  year2MechatronicsCourses,
  year3MechatronicsCourses,
} from './collegeData';

/* ── فهرس فولدرات الماتريال ────────────────────────────────────────────────
   كل فولدر Drive في التطبيق ليه فرقة وقسم ومادة ونوع ماتريال. الفهرس ده
   بيتولّد من نفس كتالوج collegeData، فمفيش قايمة تانية بتتحدّث لوحدها.
   بيستخدمه مراقب الماتريال: الفولدر اللي جاله ملف جديد بيتحوّل لإشعار،
   وطالب ما بيشوفش غير فولدرات فرقته وقسمه. */

export type MaterialFolder = {
  folderId: string;
  yearId: string;
  deptId: string;
  courseName: string;
  materialName: string;
};

const FOLDER_RE = /\/folders\/([A-Za-z0-9_-]{10,80})/;

const GROUPS = [
  { yearId: 'year1', deptId: 'mechatronics', data: year1MechatronicsCourses },
  { yearId: 'year1', deptId: 'renewable', data: year1RenewableCourses },
  { yearId: 'year2', deptId: 'mechatronics', data: year2MechatronicsCourses },
  { yearId: 'year3', deptId: 'mechatronics', data: year3MechatronicsCourses },
];

function build(): MaterialFolder[] {
  const out: MaterialFolder[] = [];
  const seen = new Set<string>();

  for (const group of GROUPS) {
    for (const semesterKey of Object.keys(group.data)) {
      for (const course of group.data[semesterKey] ?? []) {
        for (const material of course.materials ?? []) {
          const match = FOLDER_RE.exec(material.url);
          if (!match) continue;
          const folderId = match[1];
          if (seen.has(folderId)) continue;
          seen.add(folderId);
          out.push({
            folderId,
            yearId: group.yearId,
            deptId: group.deptId,
            courseName: course.name,
            materialName: material.name,
          });
        }
      }
    }
  }

  return out;
}

export const MATERIAL_FOLDERS: MaterialFolder[] = build();

export const MATERIAL_FOLDER_INDEX: Map<string, MaterialFolder> = new Map(
  MATERIAL_FOLDERS.map((folder) => [folder.folderId, folder])
);

/** فولدرات فرقة الطالب وقسمه بس. من غير فرقة أو قسم معروفين بنرجع فاضي:
 *  الأفضل مفيش إشعارات من إن إشعار من مادة مش بتاعته يوصل له. */
export function foldersForScope(scope: { yearId?: string | null; deptId?: string | null }): MaterialFolder[] {
  if (!scope.yearId || !scope.deptId) return [];
  return MATERIAL_FOLDERS.filter(
    (folder) => folder.yearId === scope.yearId && folder.deptId === scope.deptId
  );
}
