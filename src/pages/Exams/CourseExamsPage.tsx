import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { RowsSkeleton } from '../../components/Common/Skeleton';
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ExternalLink,
  Sparkles,
  Clock,
  HelpCircle,
  CheckCircle2,
  Play,
  Code2,
  X,
  Loader2,
  Eye,
  Download,
  FileText,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { EXAMS_DATA, ExamItem } from "../../data/examsData";
import { QUIZZES } from "../../data/quizzes";
import { COURSE_FILES, formatFileSize } from "../../data/courseFiles";
import { isDriveUrl, openInNewTab } from "../../utils/urlHelper";
import {
  collegeData,
  year1MechatronicsCourses,
  year1RenewableCourses,
  year2MechatronicsCourses,
  year3MechatronicsCourses,
  Year,
  Department,
  Course,
} from "../../data/collegeData";
import { supabase } from "../../lib/supabase";

interface DynamicExamRow {
  id: string;
  title: string;
  description: string | null;
  exam_type: "lecture" | "midterm" | "final" | "quiz";
  lecture_number: number | null;
  question_count: number | null;
  duration_minutes: number | null;
  source_type: "html" | "link";
  html_code: string | null;
  exam_url: string | null;
  is_ai_generated: boolean;
  views_count?: number;
}

interface UnifiedExamItem extends ExamItem {
  sourceType: "html" | "link" | "quiz";
  quizId?: string;
  htmlCode?: string | null;
  viewsCount?: number;
  isDynamic?: boolean;
}

const COURSE_ID_ALIASES: Record<string, string[]> = {
  plc: ["plc", "plc-control"],
  "material-selection": ["material-selection", "materials-selection"],
  "pc-control-basics": ["pc-control-basics", "computer-control-basics"],
  "matlab-mechatronics": ["matlab-mechatronics", "mechatronics-programming"],
};

function findCourseInfo(
  yearId?: string,
  deptId?: string,
  semesterId?: string,
  courseId?: string
): Course | undefined {
  if (!yearId || !deptId || !semesterId || !courseId) return undefined;
  let map: Record<string, Course[]> | undefined;
  if (deptId === "mechatronics") {
    if (yearId === "year1") map = year1MechatronicsCourses;
    if (yearId === "year2") map = year2MechatronicsCourses;
    if (yearId === "year3") map = year3MechatronicsCourses;
  } else if (deptId === "renewable" && yearId === "year1") {
    map = year1RenewableCourses;
  }
  return map?.[semesterId]?.find((c) => c.id === courseId);
}

export function CourseExamsPage() {
  const { deptId, yearId, semesterId, courseId } = useParams<{
    deptId?: string;
    yearId?: string;
    semesterId?: string;
    courseId?: string;
  }>();
  const navigate = useNavigate();

  const [dynamicExams, setDynamicExams] = useState<UnifiedExamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeHtmlExam, setActiveHtmlExam] = useState<UnifiedExamItem | null>(null);
  const examFrameRef = useRef<HTMLIFrameElement | null>(null);

  /**
   * الاختبار نفسه بيتعرض جوه iframe. الاختبارات اللي فيها لينكات Google Drive
   * كانت بتفتح تاب جديد بيورّث الـsandbox، ودرايف بيرفض يشتغل جواه
   * (refused to connect). الحل: الفريم بيسمح للتاب الجديد إنه يهرب من الـsandbox،
   * وأي لينك درايف بنمسكه بنفسنا ونفتحه في تاب نضيف.
   *
   * وكمان: صفحات الاختبار بتيجي وفيها هيدرها الخاص (بانر البراند + صف أقسام
   * بيلف على ٣ سطور على الموبايل) وبيعمل sticky، فبياكل نص الشاشة. بنحقن
   * ستايل صغير جوه الفريم بيشيل بانر البراند ويخلي صف الأقسام سطر واحد رفيع
   * بيتسحب أفقيًا، فالاختبار ياخد الشاشة كلها.
   */
  const EXAM_FRAME_CSS = `
    .topbar .brand, header.topbar .brand, .topbar-inner .brand { display: none !important; }
    header.topbar, .topbar {
      position: sticky !important; top: 0 !important;
      box-shadow: none !important;
      border-bottom: 1px solid var(--border, #e5e7eb) !important;
    }
    .topbar-inner {
      padding: 6px 10px !important;
      gap: 6px !important;
      flex-wrap: nowrap !important;
      max-width: none !important;
    }
    .nav-pills {
      display: flex !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      width: 100% !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }
    .nav-pills::-webkit-scrollbar { display: none; height: 0; }
    .nav-btn, .subtab {
      font-size: 12px !important;
      padding: 5px 10px !important;
      white-space: nowrap !important;
      flex: 0 0 auto !important;
    }
    .container { padding-top: 10px !important; }
    .toast { bottom: calc(16px + env(safe-area-inset-bottom)) !important; }
  `;

  const handleExamFrameLoad = useCallback(() => {
    const doc = examFrameRef.current?.contentDocument;
    if (!doc) return;

    if (!doc.getElementById("dtu-exam-player-css")) {
      const style = doc.createElement("style");
      style.id = "dtu-exam-player-css";
      style.textContent = EXAM_FRAME_CSS;
      (doc.head || doc.documentElement).appendChild(style);
    }

    /**
     * كل اختبار بيجي بهيدر بتاعه. لو الهيدر طالع تخين (أكتر من 72px) بنسيب
     * شريط الأقسام بس ونشيل بلوك البراند اللي جنبه، عشان الاختبار ياخد الشاشة.
     */
    const header = doc.querySelector("header");
    if (header && header.getBoundingClientRect().height > 72) {
      const nav = header.querySelector("nav, .nav-pills");
      const parent = nav?.parentElement;
      if (nav && parent) {
        Array.from(parent.children).forEach((child) => {
          if (child !== nav && !child.contains(nav)) {
            (child as HTMLElement).style.display = "none";
          }
        });
        (parent as HTMLElement).style.padding = "4px 10px";
        (parent as HTMLElement).style.flexWrap = "nowrap";
      }
    }

    doc.addEventListener(
      "click",
      (event) => {
        const anchor = (event.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
        if (!anchor) return;
        const href = anchor.getAttribute("href") || "";
        if (!isDriveUrl(href)) return;
        event.preventDefault();
        openInNewTab(href);
      },
      true
    );
  }, []);

  const yearObj = collegeData.find((y: Year) => y.id === yearId);
  const deptObj = yearObj?.departments.find((d: Department) => d.id === deptId);
  const courseObj = findCourseInfo(yearId, deptId, semesterId, courseId);

  useEffect(() => {
    async function fetchDynamicExams() {
      if (!courseId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const dbSemester = semesterId === "semester1" ? "first" : "second";
        const aliases = COURSE_ID_ALIASES[courseId] || [courseId];

        const { data, error } = await supabase
          .from("exams")
          .select("*")
          .in("course_id", aliases)
          .eq("semester", dbSemester)
          .order("created_at", { ascending: false });

        if (!error && data) {
          const mapped: UnifiedExamItem[] = (data as DynamicExamRow[]).map((row) => ({
            id: row.id,
            title: row.title,
            description: row.description || undefined,
            type: row.exam_type,
            lectureNumber: row.lecture_number || undefined,
            url: row.exam_url || "",
            questionCount: row.question_count || undefined,
            durationMinutes: row.duration_minutes || undefined,
            isAiGenerated: row.is_ai_generated,
            sourceType: row.source_type,
            htmlCode: row.html_code,
            viewsCount: row.views_count || 0,
            isDynamic: true,
          }));
          setDynamicExams(mapped);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchDynamicExams();
  }, [courseId, semesterId]);

  const trackExamStart = (exam: UnifiedExamItem) => {
    if (!exam.isDynamic) return;
    setDynamicExams((prev) =>
      prev.map((item) =>
        item.id === exam.id
          ? { ...item, viewsCount: (item.viewsCount || 0) + 1 }
          : item
      )
    );
    void supabase.rpc("increment_exam_views", { row_id: exam.id });
  };

  const staticExams: UnifiedExamItem[] = useMemo(() => {
    if (!courseId) return [];
    const aliases = COURSE_ID_ALIASES[courseId] || [courseId];
    const collected: ExamItem[] = [];
    for (const key of aliases) {
      if (EXAMS_DATA[key]) {
        collected.push(...EXAMS_DATA[key]);
      }
    }
    return collected.map((item) => ({
      ...item,
      sourceType: "link",
      isDynamic: false,
    }));
  }, [courseId]);

  /* الكويزات التفاعلية بتتعرض ككروت في نفس القايمة، بنفس شكل كروت
     الاختبارات التانية: نفس البادجات ونفس عدد الأسئلة والدقايق. */
  const quizExams: UnifiedExamItem[] = useMemo(() => {
    const aliases = COURSE_ID_ALIASES[courseId || ""] || [];
    if (!aliases.includes("plc")) return [];
    return QUIZZES.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      description: quiz.subtitle,
      type: "quiz",
      url: "",
      questionCount: quiz.questions.length,
      durationMinutes: quiz.questions.length,
      isAiGenerated: true,
      sourceType: "quiz",
      quizId: quiz.id,
    }));
  }, [courseId]);

  const courseFiles = useMemo(() => {
    const aliases = COURSE_ID_ALIASES[courseId || ""] || [];
    if (!aliases.includes("plc")) return [];
    return COURSE_FILES;
  }, [courseId]);

  const allExams = useMemo(() => {
    return [...quizExams, ...dynamicExams, ...staticExams];
  }, [quizExams, dynamicExams, staticExams]);

  return (
    <div className="pt-20 pb-12 px-4 max-w-5xl mx-auto" dir="rtl">
      <button
        onClick={() => navigate("/exams")}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-6 transition-colors cursor-pointer"
      >
        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        <span>العودة لقائمة المواد</span>
      </button>

      <div className="p-6 rounded-3xl bg-card border border-border/60 mb-8">
        <div className="flex items-center gap-2 text-xs text-primary font-bold mb-1">
          <span>{deptObj?.name || deptId}</span> • <span>{yearObj?.name || yearId}</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-foreground mb-2">
          اختبارات مادة {courseObj?.name || courseId || "عام"}
        </h1>
        <p className="text-xs text-muted-foreground">
          اختر الاختبار المطلوب للانتقال لنظام حل الأسئلة التفاعلي
        </p>
      </div>

      {loading ? (
        <RowsSkeleton rows={3} />
      ) : allExams.length > 0 ? (
        <div className="space-y-3">
          {allExams.map((exam: UnifiedExamItem) => (
            <div
              key={exam.id}
              className="p-4 sm:p-5 rounded-2xl bg-card border border-border/60 hover:border-primary/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                      exam.type === "midterm" || exam.type === "final"
                        ? "bg-amber-500/10 text-amber-600"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {exam.type === "lecture" && `محاضرة ${exam.lectureNumber || ""}`}
                    {exam.type === "midterm" && "اختبار ميدترم"}
                    {exam.type === "final" && "اختبار فاينل"}
                    {exam.type === "quiz" && "كويز سريع"}
                  </span>

                  {(exam.sourceType === "html" || exam.sourceType === "quiz") && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold">
                      <Code2 className="w-3 h-3" />
                      اختبار تفاعلي مدمج
                    </span>
                  )}

                  {exam.isAiGenerated && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-emerald-500/10 text-emerald-600 font-bold">
                      <Sparkles className="w-2.5 h-2.5" />
                      تقييم فوري
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-sm sm:text-base text-foreground">{exam.title}</h3>
                {exam.description && (
                  <p className="text-xs text-muted-foreground">{exam.description}</p>
                )}

                <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-1 flex-wrap">
                  {exam.questionCount && (
                    <span className="flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5" />
                      {exam.questionCount} سؤال
                    </span>
                  )}
                  {exam.durationMinutes && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {exam.durationMinutes} دقيقة
                    </span>
                  )}
                  {(exam.viewsCount || 0) > 0 && (
                    <span className="flex items-center gap-1 text-primary font-semibold">
                      <Eye className="w-3.5 h-3.5" />
                      {exam.viewsCount} محاولة
                    </span>
                  )}
                </div>
              </div>

              {exam.sourceType === "quiz" ? (
                <button
                  type="button"
                  onClick={() => navigate(`/exams/quiz/${exam.quizId}`)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
                >
                  <span>بدء الاختبار الآن</span>
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : exam.sourceType === "html" && exam.htmlCode ? (
                <button
                  type="button"
                  onClick={() => {
                    trackExamStart(exam);
                    setActiveHtmlExam(exam);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
                >
                  <span>بدء الاختبار الآن</span>
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <a
                  href={exam.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackExamStart(exam)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shrink-0"
                >
                  <span>بدء الاختبار</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 p-6 bg-card border border-border/40 rounded-3xl">
          <CheckCircle2 className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-foreground mb-1">
            لا توجد اختبارات مضافة حالياً
          </h3>
          <p className="text-xs text-muted-foreground">
            جاري إعداد امتحانات هذه المادة قريباً.
          </p>
        </div>
      )}

      {courseFiles.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-bold text-foreground mb-3">
            ملفات المادة — تحميل مباشر
          </h2>
          <div className="space-y-3">
            {courseFiles.map((file) => (
              <div
                key={file.id}
                className="p-4 sm:p-5 rounded-2xl bg-card border border-border/60 hover:border-primary/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-primary/10 text-primary">
                      ملف PDF
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-teal-500/10 text-teal-600 dark:text-teal-400 font-bold">
                      <FileText className="w-3 h-3" />
                      تحميل مباشر
                    </span>
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-foreground">{file.title}</h3>
                  <p className="text-xs text-muted-foreground">{file.note}</p>
                  <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-1 flex-wrap">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" />
                      {formatFileSize(file.sizeBytes)}
                    </span>
                  </div>
                </div>
                <a
                  href={file.url}
                  download
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shrink-0"
                >
                  <span>تحميل الملف</span>
                  <Download className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full-Screen Interactive HTML Exam Player */}
      {/* البوابة على body: شاشة الاختبار الكاملة لازم تغطي الهيدر كمان،
          وإحنا جوه main اللي عنده z-index خاص بيه. */}
      {createPortal(
      <AnimatePresence>
        {activeHtmlExam && activeHtmlExam.htmlCode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-background flex flex-col overflow-hidden"
            style={{ height: "100dvh" }}
            data-exam-player
          >
            {/* شريط واحد رفيع: عنوان الاختبار + إنهاء وإغلاق. مفيش أي حاجة تانية ثابتة. */}
            <div
              className="shrink-0 bg-card border-b border-border flex items-center justify-between gap-3 px-3 sm:px-4"
              style={{
                paddingTop: "env(safe-area-inset-top)",
                minHeight: "calc(3rem + env(safe-area-inset-top))",
              }}
            >
              <h2 className="font-bold text-[13px] sm:text-sm truncate min-w-0">
                {activeHtmlExam.title}
                <span className="hidden sm:inline text-muted-foreground font-medium">
                  {" · "}
                  {courseObj?.name || "نظام الاختبارات التفاعلية"}
                </span>
              </h2>
              <button
                type="button"
                onClick={() => setActiveHtmlExam(null)}
                className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[11px] sm:text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> إنهاء وإغلاق
              </button>
            </div>

            <div className="flex-1 min-h-0 bg-white overflow-hidden">
              <iframe
                srcDoc={activeHtmlExam.htmlCode}
                title={activeHtmlExam.title}
                sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-same-origin"
                ref={examFrameRef}
                onLoad={handleExamFrameLoad}
                className="w-full h-full border-0 block"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
      )}
    </div>
  );
}