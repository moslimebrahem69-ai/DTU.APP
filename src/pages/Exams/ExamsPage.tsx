import { useEffect, useState } from "react";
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
import { CourseSets } from "../../components/Exams/CourseSets";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { setCountForCourse, unassignedSets, bankSetsForCourse, type CourseSet } from "../../lib/examSets";
import { fetchDynamicExams } from "../../lib/dynamicExams";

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
  /* اختبارات لوحة الإدارة بتيجي من السيرفر، مقسومة على الترم وعلى المادة. */
  const [dynamicExams, setDynamicExams] = useState<Record<"first" | "second", Record<string, CourseSet[]>>>({
    first: {},
    second: {},
  });

  const selectedYear = collegeData.find((y: Year) => y.id === selectedYearId);
  const selectedDept = selectedYear?.departments.find((d: Department) => d.id === selectedDeptId);

  const sortedCollegeData = [...collegeData].sort((a: Year, b: Year) =>
    a.id.localeCompare(b.id, undefined, { numeric: true })
  );

  const unassigned = unassignedSets(selectedYearId, selectedDeptId);

  /* اختبارات لوحة الإدارة بتتقرا مرة واحدة لكل فرقة وقسم: الترمين مع بعض،
     عشان عدّاد الترم يعرف كل اختباراته قبل ما الطالب يفتحه. */
  useEffect(() => {
    if (!selectedYearId || !selectedDeptId) {
      setDynamicExams({ first: {}, second: {} });
      return;
    }
    const courseIds = Array.from(
      new Set([
        ...getCoursesForYearAndDept(selectedYearId, selectedDeptId, "semester1").map((c) => c.id),
        ...getCoursesForYearAndDept(selectedYearId, selectedDeptId, "semester2").map((c) => c.id),
      ])
    );
    let alive = true;
    void Promise.all([fetchDynamicExams(courseIds, "first"), fetchDynamicExams(courseIds, "second")]).then(
      ([first, second]) => {
        if (alive) setDynamicExams({ first, second });
      }
    );
    return () => {
      alive = false;
    };
  }, [selectedYearId, selectedDeptId]);

  /* كل اللي المادة بتفتحه: سيتات الكود + اختبارات لوحة الإدارة + بنك أسئلة
     الماتريال. العدد المعروض هو عدد الصفوف اللي المادة بتفتحها فعلاً. */
  const extrasFor = (courseId: string, sem: "semester1" | "semester2"): CourseSet[] => [
    ...(dynamicExams[sem === "semester1" ? "first" : "second"][courseId] ?? []),
    ...bankSetsForCourse(courseId),
  ];
  const countFor = (courseId: string, sem: "semester1" | "semester2") =>
    setCountForCourse(courseId) + extrasFor(courseId, sem).length;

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

      {/* الخطوة 3: الترم الأول/التاني زي صفحة الماتريال، والمواد تحته
          مباشرة. اختيار الترم أول حاجة، والقايمة مضغوطة. */}
      {selectedYearId && selectedDeptId && (
        <Tabs
          value={selectedSemKey ?? "semester1"}
          onValueChange={(v) => setSelectedSemKey(v as "semester1" | "semester2")}
          dir="rtl"
          className="w-full"
        >
          <TabsList className="mb-2.5 grid h-9 w-full grid-cols-2 rounded-xl border border-hair bg-accent/40 p-0.5">
            {(["semester1", "semester2"] as const).map((key) => {
              const courses = getCoursesForYearAndDept(selectedYearId, selectedDeptId, key);
              const sets = courses.reduce((n, course) => n + countFor(course.id, key), 0);
              return (
                <TabsTrigger
                  key={key}
                  value={key}
                  className="tap-44 rounded-lg text-[11.5px] font-semibold text-sub data-[state=active]:bg-brand data-[state=active]:text-brand-ink data-[state=active]:shadow-sm"
                >
                  {key === "semester1" ? "الترم الأول" : "الترم الثاني"}
                  {sets > 0 && (
                    <span className="ms-1.5 text-[10px] font-bold opacity-80 tnum">
                      {sets.toLocaleString("ar-EG")}
                    </span>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {(["semester1", "semester2"] as const).map((key) => {
            const courses = getCoursesForYearAndDept(selectedYearId, selectedDeptId, key);
            const withSets = courses.filter((course) => countFor(course.id, key) > 0);
            const empty = courses.filter((course) => countFor(course.id, key) === 0);
            return (
              <TabsContent key={key} value={key}>
                {courses.length === 0 ? (
                  <div className="rounded-2xl border border-hair bg-card py-6 text-center">
                    <p className="text-label text-muted-ink">لا توجد مواد مضافة حالياً لهذا الترم.</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {withSets.map((course: Course) => (
                      <CourseSets key={course.id} course={course} extra={extrasFor(course.id, key)} />
                    ))}
                    {empty.length > 0 && (
                      <p className="px-1 pt-1 text-[11px] leading-relaxed text-muted-ink">
                        {empty.length.toLocaleString("ar-EG")} مواد لسه مفيش لها اختبارات إلكترونية:{" "}
                        {empty.map((c) => c.name).join("، ")}
                      </p>
                    )}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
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

    </div>
  );
}