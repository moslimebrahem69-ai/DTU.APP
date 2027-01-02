import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen,
  ChevronLeft,
  Sparkles,
  Bot,
  Monitor,
  Snowflake,
  Cpu,
  Car,
  SunMedium,
  Droplets,
  GraduationCap,
  Layers,
  FileUp,
  FileCheck2,
  LucideIcon,
} from "lucide-react";
import { collegeData, Year, Department, Course } from "../../data/collegeData";
import { subjectsFor, type SemesterKey } from "../../lib/subjectScope";
import { useStudentProfile } from "../../contexts/StudentProfileContext";
import { ExamBank } from "./ExamBank";
import { CourseSets } from "../../components/Exams/CourseSets";
import { setCountForCourse, unassignedSets } from "../../lib/examSets";

const DEPARTMENT_ICONS: Record<string, LucideIcon> = {
  mechatronics: Bot,
  it: Monitor,
  refrigeration: Snowflake,
  stamping: Cpu,
  autotronics: Car,
  renewable: SunMedium,
  waterTreatment: Droplets,
};

/* من السجل المتحقق بس: فرقة أو قسم مالوش مواد متسجلة بيرجّع فاضي. */
function getCoursesForYearAndDept(
  yearId: string | null,
  deptId: string | null,
  semKey: SemesterKey | null
): Course[] {
  if (!yearId || !deptId || !semKey) return [];
  return subjectsFor(yearId, deptId, semKey);
}

export function ExamsPage() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  // الاختبارات بتفتح على فرقة الطالب وقسمه، والبريدف كرامب يرجّعه لأي حاجة تانية.
  const [selectedYearId, setSelectedYearId] = useState<string | null>(profile?.yearId ?? null);
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(profile?.deptId ?? null);
  const [selectedSemKey, setSelectedSemKey] = useState<"semester1" | "semester2" | null>(null);

  const selectedYear = collegeData.find((y: Year) => y.id === selectedYearId);
  const selectedDept = selectedYear?.departments.find((d: Department) => d.id === selectedDeptId);

  const sortedCollegeData = [...collegeData].sort((a: Year, b: Year) =>
    a.id.localeCompare(b.id, undefined, { numeric: true })
  );

  const activeCourses = getCoursesForYearAndDept(selectedYearId, selectedDeptId, selectedSemKey);
  const unassigned = unassignedSets(selectedYearId, selectedDeptId);
  const coursesWithSets = activeCourses.filter((course) => setCountForCourse(course.id) > 0);
  const coursesEmpty = activeCourses.filter((course) => setCountForCourse(course.id) === 0);

  return (
    <div className="mx-auto w-full max-w-5xl pb-10" dir="rtl">
      {/* العنوان — مضغوط عشان المحتوى يبدأ فوق */}
      <header className="mb-3">
        <div className="mb-1 flex items-center gap-1.5 text-micro font-semibold text-brand">
          <Sparkles className="h-3 w-3" />
          <span>منصة الاختبارات</span>
        </div>
        <h1 className="text-head font-bold leading-tight text-ink">الاختبارات الإلكترونية</h1>
        <p className="mt-1 text-label leading-relaxed text-muted-ink">
          اختر السنة والقسم والترم للوصول لاختبارات المادة.
        </p>
      </header>

      {/* مسار التنقل */}
      <nav
        className={`[-ms-overflow-style:none] [scrollbar-width:none] -mx-1 mb-3 flex items-center gap-1 overflow-x-auto px-1 pb-0.5 ${
          selectedYear ? "" : "hidden"
        }`}
      >
        <button
          onClick={() => {
            setSelectedYearId(null);
            setSelectedDeptId(null);
            setSelectedSemKey(null);
          }}
          className={`shrink-0 rounded-lg px-2 py-1 text-micro font-semibold transition-colors ${
            !selectedYearId ? 'bg-brand text-brand-ink' : 'text-muted-ink'
          }`}
        >
          السنوات
        </button>
        {selectedYear && (
          <>
            <ChevronLeft className="h-3 w-3 shrink-0 text-muted-ink/50" />
            <button
              onClick={() => {
                setSelectedDeptId(null);
                setSelectedSemKey(null);
              }}
              className={`shrink-0 rounded-lg px-2 py-1 text-micro font-semibold transition-colors ${
                selectedYearId && !selectedDeptId ? 'bg-brand text-brand-ink' : 'text-muted-ink'
              }`}
            >
              {selectedYear.name}
            </button>
          </>
        )}
        {selectedDept && (
          <>
            <ChevronLeft className="h-3 w-3 shrink-0 text-muted-ink/50" />
            <button
              onClick={() => setSelectedSemKey(null)}
              className={`shrink-0 rounded-lg px-2 py-1 text-micro font-semibold transition-colors ${
                selectedDeptId && !selectedSemKey ? 'bg-brand text-brand-ink' : 'text-muted-ink'
              }`}
            >
              {selectedDept.name}
            </button>
          </>
        )}
        {selectedSemKey && (
          <>
            <ChevronLeft className="h-3 w-3 shrink-0 text-muted-ink/50" />
            <span className="shrink-0 rounded-lg bg-brand px-2 py-1 text-micro font-semibold text-brand-ink">
              {selectedSemKey === 'semester1' ? 'الترم الأول' : 'الترم الثاني'}
            </span>
          </>
        )}
      </nav>

      {/* جدول الامتحانات اتشال من هنا بقراره: المواعيد فضلت بيانات
          (الرئيسية وخطة النهاردة بيقروا منها)، بس الجدول نفسه مش معروض. */}

      {/* الخطوة 1: اختيار السنة */}
      {!selectedYearId && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 gap-2 lg:grid-cols-4"
        >
          {sortedCollegeData.map((year: Year) => (
            <button
              key={year.id}
              onClick={() => setSelectedYearId(year.id)}
              className="flex w-full items-center gap-3 rounded-2xl border border-hair bg-card px-3.5 py-3 text-start transition-colors hover:border-brand/40 cursor-pointer"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand-tint text-brand">
                <BookOpen className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-semibold text-ink">{year.name}</span>
                <span className="mt-0.5 block text-micro text-muted-ink">
                  {year.departments.length.toLocaleString('ar-EG')} أقسام متاحة
                </span>
              </span>
              <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink/60" />
            </button>
          ))}
        </motion.div>
      )}

      {/* الخطوة 2: اختيار القسم */}
      {selectedYearId && !selectedDeptId && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
        >
          {selectedYear?.departments.map((dept: Department) => {
            const IconComponent = DEPARTMENT_ICONS[dept.id] || GraduationCap;
            return (
              <button
                key={dept.id}
                type="button"
                disabled={!dept.enabled}
                onClick={() => setSelectedDeptId(dept.id)}
                className={`flex items-center gap-3 rounded-2xl border border-hair bg-card px-3.5 py-3 text-start transition-colors ${
                  dept.enabled
                    ? "hover:border-brand/40 cursor-pointer"
                    : "cursor-not-allowed opacity-55"
                }`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand-tint text-brand">
                  <IconComponent className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 text-right">
                  <h3 className="truncate text-body font-semibold text-ink">{dept.name}</h3>
                  <p className="mt-0.5 text-micro text-muted-ink">
                    {dept.enabled ? "عرض التيرمات والمواد" : "قريباً"}
                  </p>
                </div>
                {dept.enabled && (
                  <ChevronLeft className="h-4 w-4 shrink-0 text-muted-ink/60" />
                )}
              </button>
            );
          })}
        </motion.div>
      )}

      {/* الخطوة 3: اختيار الترم */}
      {selectedYearId && selectedDeptId && !selectedSemKey && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto grid w-full max-w-[560px] grid-cols-2 gap-2 sm:gap-3"
        >
          {[
            { key: "semester1" as const, label: "الترم الأول" },
            { key: "semester2" as const, label: "الترم الثاني" },
          ].map((term) => {
            /* الترم اللي مفيش وراه مواد بيبان مقفول ومكتوب عليه السبب،
               بدل ما يبقى سطح بيتضغط ومايحصلش حاجة. */
            const termCourses = getCoursesForYearAndDept(selectedYearId, selectedDeptId, term.key);
            const empty = termCourses.length === 0;
            /* عدد الاختبارات الإلكترونية في الترم، مش عدد المواد بس:
               الطالب بيفتح الترم عشان يعرف فيه اختبارات ولا لأ. */
            const termSets = termCourses.reduce((n, course) => n + setCountForCourse(course.id), 0);
            return (
              <button
                key={term.key}
                type="button"
                disabled={empty}
                onClick={() => setSelectedSemKey(term.key)}
                className={`flex items-center gap-3 rounded-2xl border border-hair bg-card px-3.5 py-3.5 text-start transition-colors ${
                  empty ? "cursor-not-allowed opacity-55" : "hover:border-brand/40 cursor-pointer"
                }`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand-tint text-brand">
                  <Layers className="h-4 w-4" />
                </span>
                <div className="min-w-0 text-right">
                  <h3 className="text-body font-semibold text-ink">{term.label}</h3>
                  <p className="mt-0.5 text-micro text-muted-ink">
                    {empty
                      ? "مفيش مواد متسجلة للترم ده"
                      : `${termCourses.length.toLocaleString("ar-EG")} ${termCourses.length === 1 ? "مادة" : "مواد"} · ${
                          termSets > 0 ? `${termSets.toLocaleString("ar-EG")} اختبار` : "مفيش اختبارات لسه"
                        }`}
                  </p>
                </div>
              </button>
            );
          })}
        </motion.div>
      )}

      {/* الخطوة 4: عرض كروت المواد */}
      {selectedYearId && selectedDeptId && selectedSemKey && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-hair pb-2">
            <h2 className="min-w-0 truncate text-body font-semibold text-ink">
              مواد {selectedSemKey === "semester1" ? "الترم الأول" : "الترم الثاني"} · {selectedYear?.name}
            </h2>
            <button
              onClick={() => setSelectedSemKey(null)}
              className="shrink-0 text-micro font-semibold text-brand"
            >
              تغيير الترم
            </button>
          </div>

          {activeCourses.length > 0 ? (
            <div className="space-y-1.5">
              {/* المواد اللي فيها اختبارات الأول، واللي مالهاش تتحط في سطر
                  واحد قصير في الآخر بدل ما تاخد كارت كامل كل واحدة. */}
              {coursesWithSets.map((course: Course) => (
                <CourseSets key={course.id} course={course} />
              ))}
              {coursesEmpty.length > 0 && (
                <p className="px-1 pt-1 text-[11px] leading-relaxed text-muted-ink">
                  {coursesEmpty.length.toLocaleString("ar-EG")} مواد لسه مفيش لها اختبارات إلكترونية:{" "}
                  {coursesEmpty.map((c) => c.name).join("، ")}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-hair bg-card py-8 text-center">
              <p className="text-label text-muted-ink">
                لا توجد مواد مضافة حالياً لهذا الترم.
              </p>
            </div>
          )}
        </motion.div>
      )}

      {/* السيتات اللي مادتها مش مسجلة في كتالوج الفرقة والقسم: بتظهر باسمها
          في مكان واضح، وما بتتحطش في ترم على التخمين. */}
      {unassigned.length > 0 && (
        <section className="mt-4 rounded-2xl border border-dashed border-hair bg-card/60 px-3.5 py-3">
          <h2 className="text-micro font-bold text-muted-ink">اختبارات مش مرتبطة بمادة</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-ink">
            مادتها مش مسجلة في كتالوج فرقتك وقسمك، فمش هنحطها في ترم من عندنا.
          </p>
          <div className="mt-2 space-y-1">
            {unassigned.map((set) => (
              <button
                key={set.id}
                type="button"
                onClick={() => (set.route ? navigate(set.route) : set.url && window.open(set.url, "_blank", "noopener"))}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-hair bg-card px-3 py-2 text-start cursor-pointer"
              >
                <span className="min-w-0 truncate text-body-sm font-semibold text-ink">{set.title}</span>
                <span className="shrink-0 text-[10px] font-semibold text-muted-ink">افتح</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* مدخل: حوّل ملفك لاختبار */}
      <section className="mt-4">
        <button
          type="button"
          onClick={() => navigate("/exams/from-file")}
          className="flex w-full items-center gap-3 rounded-2xl border border-brand-hair bg-brand-tint px-3.5 py-3 text-start cursor-pointer"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand text-brand-ink">
            <FileUp className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-body font-semibold text-ink">حوّل ملفك لاختبار</span>
            <span className="mt-0.5 block text-micro text-muted-ink">
              اختار PDF من تليفونك، وإحنا نبني منه أسئلة من محتواه.
            </span>
          </span>
          <ChevronLeft className="h-4 w-4 shrink-0 text-brand" />
        </button>
      </section>

      {/* بنك الأسئلة جوه الترم الأول: أسئلته من شيتات الترم الأول، فمكانه
          تحت مواده مش قسم منفصل برّه الترمين. */}
      {selectedSemKey === "semester1" && (
        <ExamBank yearId={selectedYearId} deptId={selectedDeptId} />
      )}
    </div>
  );
}