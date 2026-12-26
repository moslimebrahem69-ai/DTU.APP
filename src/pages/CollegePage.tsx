import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Cpu,
  Zap,
  Snowflake,
  Wrench,
  Car,
  Leaf,
  Droplets,
  ChevronDown,
  ChevronLeft,
} from 'lucide-react';
import {
  collegeData,
  year1MechatronicsCourses,
  year1RenewableCourses,
  year2MechatronicsCourses,
  year3MechatronicsCourses,
  type Course,
} from '../data/collegeData';
import { useTheme } from '../contexts/ThemeContext';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { findDept, findYear } from '../lib/studentProfile';
import { GlobalSearch } from '../components/Common/GlobalSearch';

/* المواد الموجودة فعلاً في الملفات، مفتاحها فرقة:قسم */
const COURSE_SETS: Record<string, Record<string, Course[]>> = {
  'year1:mechatronics': year1MechatronicsCourses,
  'year1:renewable': year1RenewableCourses,
  'year2:mechatronics': year2MechatronicsCourses,
  'year3:mechatronics': year3MechatronicsCourses,
};

const courseSet = (yearId: string, deptId: string) => COURSE_SETS[`${yearId}:${deptId}`];

const countCourses = (set?: Record<string, Course[]>) =>
  set ? Object.values(set).reduce((total, list) => total + list.length, 0) : 0;

const subjectsOf = (set?: Record<string, Course[]>) => {
  if (!set) return [];
  const seen = new Set<string>();
  return Object.values(set)
    .flat()
    .filter((course) => (seen.has(course.id) ? false : (seen.add(course.id), true)));
};

const matCount = (n: number) => (n === 1 ? 'مادة' : n === 2 ? 'مادتين' : n <= 10 ? 'مواد' : 'مادة');

/* سطر واحد بيقول إيه المتاح دلوقتي فعلاً، من غير ما ندي حاجة مش موجودة */
const coverageLine = () => {
  const byDept = new Map<string, string[]>();
  collegeData.forEach((year) => {
    const yearNumber = year.id.replace('year', '');
    year.departments.forEach((dept) => {
      if (countCourses(courseSet(year.id, dept.id)) === 0) return;
      const list = byDept.get(dept.name) ?? [];
      list.push(yearNumber === '1' ? '١' : yearNumber === '2' ? '٢' : '٣');
      byDept.set(dept.name, list);
    });
  });
  return [...byDept.entries()].map(([dept, years]) => `${dept} ${years.join(' و')}`).join('، ');
};

// Icon mapping dictionary
const departmentIcons = {
  mechatronics: Cpu,
  it: Zap,
  refrigeration: Snowflake,
  stamping: Wrench,
  autotronics: Car,
  renewable: Leaf,
  waterTreatment: Droplets,
};

export function CollegePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { animationsEnabled } = useTheme();
  const { profile } = useStudentProfile();
  const [showAllYears, setShowAllYears] = useState(false);

  const myYear = findYear(profile?.yearId ?? null);
  const myDept = findDept(profile?.yearId, profile?.deptId);
  const otherYears = collegeData.filter((year) => year.id !== profile?.yearId);
  const mySubjects = myYear && myDept ? subjectsOf(courseSet(myYear.id, myDept.id)) : [];

  return (
    <div className="space-y-3 pb-8 pt-1">
      {/* العنوان + البحث */}
      <motion.div
        initial={animationsEnabled ? { y: 15, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        className="space-y-2.5"
      >
        <div>
          <h1 className="text-head font-bold text-ink">الماتريال</h1>
          <p className="mt-0.5 text-label text-muted-ink">
            ماتريال فرقتك وقسمك، وباقي الفرق لو حبيت تبص عليها.
          </p>
        </div>
        <GlobalSearch />
        <p className="text-[10.5px] leading-relaxed text-muted-ink">
          المواد المتاحة دلوقتي: {coverageLine()}
        </p>
      </motion.div>

      {/* مواد الطالب — من بياناته اللي سجّلها */}
      {myYear && myDept && (
        <motion.button
          initial={animationsEnabled ? { y: 10, opacity: 0 } : {}}
          animate={{ y: 0, opacity: 1 }}
          onClick={() => navigate(`/college/${myYear.id}/${myDept.id}`)}
          className="flex w-full items-center gap-3 rounded-2xl border border-brand-hair bg-brand-tint px-3.5 py-3 text-start cursor-pointer"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-brand-ink">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-micro font-semibold text-brand">ماتريالك</span>
            <span className="mt-0.5 block truncate text-body font-bold text-ink">
              {myYear.name} · {myDept.name}
            </span>
            <span className="mt-0.5 block text-micro text-sub">
              سكشن {(profile?.section ?? 0).toLocaleString('ar-EG')}، اضغط تفتح المواد
            </span>
          </span>
          <ChevronLeft className="h-4 w-4 shrink-0 text-brand" />
        </motion.button>
      )}

      {/* المواد نفسها — نظرة قبل ما يدخل */}
      {mySubjects.length > 0 && (
        <motion.section
          initial={animationsEnabled ? { y: 10, opacity: 0 } : {}}
          animate={{ y: 0, opacity: 1 }}
          className="rounded-2xl border border-hair bg-card p-3"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-label font-semibold text-ink">المواد اللي جوه</span>
            <span className="text-micro text-muted-ink">
              <span className="tnum">{mySubjects.length.toLocaleString('ar-EG')}</span> {matCount(mySubjects.length)} في الترمين
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {mySubjects.map((course) => {
              /* كل شيب بيوّدي لمادته هي جوه صفحة القسم، مش لصفحة القسم زي
                 ما كانت. والمادة اللي ملهاش ماتريال بتبان مقفولة. */
              const hasMaterials = (course.materials?.length ?? 0) > 0;
              return (
                <button
                  key={course.id}
                  type="button"
                  disabled={!hasMaterials}
                  title={hasMaterials ? course.name : `${course.name} — مفيش ماتريال لسه`}
                  onClick={() => navigate(`/college/${myYear?.id}/${myDept?.id}#course-${course.id}`)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                    hasMaterials
                      ? 'border-hair bg-canvas text-sub hover:border-brand/40 hover:text-ink cursor-pointer'
                      : 'cursor-not-allowed border-hair bg-canvas/40 text-muted-ink opacity-60'
                  }`}
                >
                  {course.name}
                </button>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* باقي الفرق — مقفولة افتراضيًا عشان الصفحة تفضل على مقررات الطالب */}
      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <button
          type="button"
          onClick={() => setShowAllYears((prev) => !prev)}
          className="flex w-full items-center gap-2 px-3.5 py-3 text-start cursor-pointer"
        >
          <span className="text-body font-semibold text-ink">تصفح باقي الفرق</span>
          <span className="text-micro text-muted-ink">
            {(collegeData.length - 1).toLocaleString('ar-EG')} فرق
          </span>
          <ChevronDown
            className={`ms-auto h-4 w-4 shrink-0 text-muted-ink transition-transform ${
              showAllYears ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showAllYears && (
          <div className="space-y-3 border-t border-hair p-3.5">
            {otherYears.map((year) => (
              <div key={year.id}>
                <h2 className="mb-1.5 flex items-center gap-1.5 text-label font-semibold text-sub">
                  <BookOpen className="h-3.5 w-3.5 text-muted-ink" />
                  {t(year.nameKey)}
                </h2>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {year.departments.map((dept) => {
                    const DeptIcon = departmentIcons[dept.id as keyof typeof departmentIcons] || Users;
                    return (
                      <button
                        key={dept.id}
                        onClick={() => {
                          if (dept.enabled) navigate(`/college/${year.id}/${dept.id}`);
                        }}
                        disabled={!dept.enabled}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-start transition-colors ${
                          dept.enabled
                            ? 'border-hair bg-card hover:border-brand/40 cursor-pointer'
                            : 'cursor-not-allowed border-hair opacity-55'
                        }`}
                      >
                        <span
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                            dept.enabled ? 'bg-brand-tint text-brand' : 'bg-muted text-muted-ink'
                          }`}
                        >
                          <DeptIcon className="h-3.5 w-3.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-label font-semibold text-ink">
                            {t(dept.nameKey)}
                          </span>
                          <span className="block truncate text-[9px] text-muted-ink">
                            {(() => {
                              const n = countCourses(courseSet(year.id, dept.id));
                              if (n > 0) return `${n.toLocaleString('ar-EG')} ${matCount(n)}`;
                              return dept.enabled ? 'عرض المواد' : t('comingSoon');
                            })()}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
