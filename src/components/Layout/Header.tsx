import { useState, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  Bot,
  Sparkles,
  Home,
  Cpu,
  Youtube,
  GraduationCap,
  BookOpen,
  Timer,
  Briefcase,
  Wrench,
  Menu,
  X,
  Search,
  FileText,
  ArrowLeft,
  ExternalLink,
  ChevronLeft,
  ChevronDown,
  FileCheck,
  FolderOpen,
  CheckSquare,
  Calendar,
  Shield,
  Settings,
  UserRound,
  CalendarDays,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../ui/button";
import { useTheme } from "../../contexts/ThemeContext";
import { ThemeToggle } from "../Common/ThemeToggle";
import { globalSearch } from "../../data/collegeData";
import { NotificationBell } from "./NotificationBell";
import { useStudentProfile } from "../../contexts/StudentProfileContext";
import { describeProfile, firstName as profileFirstName } from "../../lib/studentProfile";

const normalizeArabicText = (text: string) => {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u0652]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\bو\s+/g, "و")
    .trim();
};

const STATIC_SEARCH_ITEMS = [
  { id: "p-1", title: "الرئيسية", category: "صفحة", path: "/", icon: Home },
  {
    id: "p-2",
    title: "أدوات الذكاء الاصطناعي",
    category: "قسم",
    path: "/ai-tools",
    icon: Cpu,
    keywords: "chatgpt claude gemini ai ذكاء اصطناعي",
  },
  {
    id: "p-3",
    title: "قنوات يوتيوب التعليمية",
    category: "قسم",
    path: "/youtube",
    icon: Youtube,
    keywords: "شرح كورسات يوتيوب فيديوهات",
  },
  {
    id: "p-4",
    title: "منصات التعليم",
    category: "قسم",
    path: "/platforms",
    icon: GraduationCap,
    keywords: "udemy coursera منصات كورسات",
  },
  {
    id: "p-5",
    title: "الماتريال",
    category: "قسم",
    path: "/college",
    icon: BookOpen,
    keywords: "مواد محاضرة سكاشن امتحانات فرق دراسية",
  },
  {
    id: "p-7",
    title: "تايمر الدراسة (بومودورو)",
    category: "أداة",
    path: "/timer",
    icon: Timer,
    keywords: "بومودورو تايمر دراسة وقت",
  },
  {
    id: "p-8",
    title: "الاختبارات الإلكترونية",
    category: "قسم",
    path: "/exams",
    icon: FileCheck,
    keywords: "امتحانات كويزات اختبارات كويز ميدترم فاينل quiz test",
  },
  {
    id: "p-10",
    title: "ملفات الكورسات",
    category: "قسم",
    path: "/files",
    icon: FolderOpen,
    keywords: "ملفات pdf تحميل امتحان تجريبي ورقة تلخيص نوتس",
  },
  {
    id: "p-9",
    title: "خطط المذاكرة والمهام",
    category: "قسم",
    path: "/study-plan",
    icon: CheckSquare,
    keywords: "مهام خطط مذاكرة تو دو ليست todo list أهداف",
  },
  {
    id: "ai-1",
    title: "ChatGPT",
    category: "أداة AI",
    path: "/ai-tools",
    icon: Cpu,
    keywords: "شات جي بي تي توليد نصوص",
  },
  {
    id: "ai-2",
    title: "Claude AI",
    category: "أداة AI",
    path: "/ai-tools",
    icon: Cpu,
    keywords: "كلاود برمجة كتابة",
  },
  {
    id: "ai-3",
    title: "Gemini",
    category: "أداة AI",
    path: "/ai-tools",
    icon: Cpu,
    keywords: "جميناي جوجل",
  },
  {
    id: "sw-1",
    title: "AutoCAD",
    category: "برنامج هندسي",
    path: "/engineering-software",
    icon: Wrench,
    keywords: "أوتوكاد رسم هندسي 2D",
  },
  {
    id: "sw-2",
    title: "SolidWorks",
    category: "برنامج هندسي",
    path: "/engineering-software",
    icon: Wrench,
    keywords: "سوليد وركس تصميم 3D",
  },
];

export function Header() {
  const { animationsEnabled } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const { profile } = useStudentProfile();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isTimerFullscreen, setIsTimerFullscreen] = useState(false);

  /* ── شريط التنقل: بيتقاس بالعرض الحقيقي ──────────────────────────
     كل رابط بياخد عرضه المقاس، وأول ما المساحة تخلص الباقي بيروح
     لقائمة «المزيد». مفيش رابط بيتغطى على رابط ولا اللوجو بيتزنق. */
  const navAreaRef = useRef<HTMLDivElement | null>(null);
  const measureRowRef = useRef<HTMLDivElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(99);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchInline, setSearchInline] = useState(true);

  useLayoutEffect(() => {
    const measure = () => {
      const area = navAreaRef.current;
      const row = measureRowRef.current;
      if (!area || !row) return;

      const avail = area.clientWidth;
      const items = Array.from(row.children) as HTMLElement[];
      const widths = items.map((el) => el.offsetWidth);
      const gap = 4;
      const moreWidth = 92; // زر «المزيد» + المسافة قبله

      let used = 0;
      let count = 0;
      for (const w of widths) {
        if (used + w + gap <= avail) {
          used += w + gap;
          count += 1;
        } else break;
      }
      if (count < widths.length) {
        while (count > 0 && used + moreWidth > avail) {
          count -= 1;
          used -= widths[count] + gap;
        }
      }
      setVisibleCount(count);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (navAreaRef.current) ro.observe(navAreaRef.current);
    if (measureRowRef.current) ro.observe(measureRowRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1200px)");
    const apply = () => setSearchInline(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-more-menu]")) setMoreOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [moreOpen]);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleFullscreenEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      setIsTimerFullscreen(customEvent.detail?.isFullscreen || false);
    };

    window.addEventListener("dtu_timer_fullscreen", handleFullscreenEvent);
    return () => {
      window.removeEventListener("dtu_timer_fullscreen", handleFullscreenEvent);
    };
  }, []);

  useEffect(() => {
    if (location.pathname !== "/timer") {
      setIsTimerFullscreen(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileDrawerOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  /* بحث واحد: مواد وماتريال الطالب في قسم، وصفحات وأدوات التطبيق في قسم تاني.
     الترتيب بيخلي المادة/الملف فوق لأنه اللي الطالب بيدوّر عليه أكتر. */
  const searchGroups = useMemo(() => {
    const rawQuery = searchQuery.trim();
    const normalizedQuery = normalizeArabicText(rawQuery);

    const materialRows = rawQuery
      ? globalSearch(rawQuery, {
          yearId: profile?.yearId,
          deptId: profile?.deptId,
        }).map((res, index) => ({
          id: `college-res-${index}`,
          /* اسم المادة هو اللي بيميّز النتيجة، فبياخد السطر الأول؛ والملف
             اللي اتلقى (شيت/محاضرة/امتحان) والترم تحتيه. */
          title: res.courseName,
          category: `${res.materialName} · ${res.semesterName}`,
          path: res.materialUrl,
          icon: res.materialType === 'drive' ? FileText : BookOpen,
          isExternal: true,
        }))
      : [];

    const pageItems = rawQuery
      ? STATIC_SEARCH_ITEMS.filter((item) => {
          const title = normalizeArabicText(item.title);
          const category = normalizeArabicText(item.category);
          const keywords = normalizeArabicText(item.keywords || '');
          return (
            title.includes(normalizedQuery) ||
            category.includes(normalizedQuery) ||
            keywords.includes(normalizedQuery)
          );
        })
      : STATIC_SEARCH_ITEMS.slice(0, 9);

    const pageRows = pageItems.map((item) => ({ ...item, isExternal: false }));

    return [
      { key: 'materials', label: 'ماتريال وملفات', rows: materialRows },
      { key: 'pages', label: 'صفحات وأدوات', rows: pageRows },
    ].filter((group) => group.rows.length > 0);
  }, [searchQuery, profile?.yearId, profile?.deptId]);

  const resultCount = searchGroups.reduce((sum, group) => sum + group.rows.length, 0);

  const handleSelectResult = (path: string, isExternal: boolean) => {
    if (
      isExternal &&
      (path.startsWith("http://") || path.startsWith("https://"))
    ) {
      window.open(path, "_blank", "noopener,noreferrer");
    } else {
      navigate(path);
    }
    setSearchModalOpen(false);
    setSearchQuery("");
  };

  const navItems = [
    {
      path: "/",
      label: "الرئيسية",
      icon: Home,
      desc: "الصفحة الرئيسية للمنصة",
    },
    {
      path: "/ai-tools",
      label: "أدوات AI",
      icon: Cpu,
      desc: "أفضل أدوات الذكاء الاصطناعي",
    },
    {
      path: "/youtube",
      label: "يوتيوب",
      icon: Youtube,
      desc: "قنوات ومصادر الشرح",
    },
    {
      path: "/platforms",
      label: "المنصات",
      icon: GraduationCap,
      desc: "منصات التعلم الكبرى",
    },
    {
      path: "/college",
      label: "الماتريال",
      icon: BookOpen,
      desc: "الماتريال والفرق الأكاديمية",
    },
    {
      path: "/exams",
      label: "الاختبارات",
      icon: FileCheck,
      desc: "امتحانات تفاعلية واختبارات AI",
    },
    {
      path: "/files",
      label: "الملفات",
      icon: FolderOpen,
      desc: "ملفات الكورسات: امتحانات تجريبية وورق تلخيص",
    },
    {
      path: "/study-plan",
      label: "خطط المذاكرة",
      icon: CheckSquare,
      desc: "قائمة المهام والأهداف اليومية",
    },
    {
      path: "/trainings",
      label: "التدريبات والإيفنتس",
      icon: CalendarDays,
      desc: "تدريبات وإيفنتات وكورسات بتتعلن من الكلية",
    },
    {
      path: "/schedule",
      label: "الجدول الدراسي",
      icon: Calendar,
      desc: "جدول المحاضرات والسكاشن التفاعلي",
    },
    {
      path: "/settings",
      label: "الإعدادات",
      icon: Settings,
      desc: "بياناتك الدراسية والمظهر",
    },
    {
      path: "/freelance",
      label: "الفريلانس والشغل",
      icon: Briefcase,
      desc: "شغل بمهارة عندك وإزاي توفقه مع الدراسة",
    },
    {
      path: "/timer",
      label: "التايمر",
      icon: Timer,
      desc: "مؤقت بومودورو للتركيز",
    },
    {
      path: "/prompts",
      label: "برومبتات لينكدإن",
      icon: Sparkles,
      desc: "برومبتات جاهزة لبوست و About ونقاط خبرة",
    },
    {
      path: "/course",
      label: "كورس الفريلانس",
      icon: BookOpen,
      desc: "من الفكرة لموقع بيتباع: كتالوج خدمات وبرومبتات وتشيك ليست",
    },
    {
      path: "/about",
      label: "عن اللي عمل المنصة",
      icon: UserRound,
      desc: "مسلم إبراهيم: طالب ميكاترونكس وبنى المنصة لزمايله",
    },
  ];

  if (isTimerFullscreen) {
    return null;
  }

  return (
    <>
      <motion.header
        initial={animationsEnabled ? { y: -30, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 22 }}
        className="fixed top-0 left-0 right-0 z-40 bg-background border-b border-hair"
      >
        <div className="w-full px-4 md:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16 w-full gap-2">
            
            {/* 1. أقصى اليمين: اللوجو */}
            <motion.div
              className="flex items-center space-x-2 rtl:space-x-reverse cursor-pointer select-none shrink-0"
              onClick={() => {
                navigate("/");
                setMobileDrawerOpen(false);
              }}
              whileHover={animationsEnabled ? { scale: 1.02 } : {}}
              whileTap={animationsEnabled ? { scale: 0.97 } : {}}
            >
              <div className="relative flex items-center justify-center w-8 h-8 rounded-[10px] bg-brand text-brand-ink">
                <Bot className="h-[18px] w-[18px]" />
              </div>
              <h1 className="text-title font-bold text-ink tracking-tight">
                DTU
              </h1>
            </motion.div>

            {/* 2. المنتصف: الروابط — عرض محسوب، والباقي في «المزيد» */}
            <div
              ref={navAreaRef}
              className="relative hidden min-w-0 flex-1 items-center justify-center lg:flex"
            >
              <div className="flex min-w-0 items-center gap-1">
                {navItems.slice(0, visibleCount).map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className={`relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}

                {visibleCount < navItems.length && (
                  <div className="relative shrink-0" data-more-menu>
                    <button
                      onClick={() => setMoreOpen((v) => !v)}
                      aria-haspopup="menu"
                      aria-expanded={moreOpen}
                      className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        moreOpen
                          ? "bg-accent text-foreground"
                          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                      }`}
                    >
                      <span>المزيد</span>
                      <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
                    </button>

                    <AnimatePresence>
                      {moreOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.14 }}
                          role="menu"
                          className="absolute end-0 top-full z-50 mt-1.5 w-56 overflow-hidden rounded-xl border border-hair bg-card p-1"
                        >
                          {navItems.slice(visibleCount).map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                              <button
                                key={item.path}
                                role="menuitem"
                                onClick={() => {
                                  navigate(item.path);
                                  setMoreOpen(false);
                                }}
                                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-xs font-bold transition-colors cursor-pointer ${
                                  isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-sub hover:bg-accent/60 hover:text-ink"
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5 shrink-0" />
                                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* صف قياس مخفي: نفس ستايل الروابط، بيقرأ عرض كل واحد */}
              <div
                ref={measureRowRef}
                aria-hidden="true"
                className="pointer-events-none invisible absolute start-0 top-0 flex items-center gap-1"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <span
                      key={item.path}
                      className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-transparent px-2.5 py-1.5 text-xs font-bold"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* 3. أقصى اليسار: الأدمن، البحث، الدارك مود، وقائمة الموبايل */}
            <div className="flex items-center gap-2 shrink-0">
              
              {/* زر لوحة التحكم (الأدمن) */}
              <button
                onClick={() => navigate("/admin")}
                className="flex items-center justify-center w-8 h-8 rounded-lg border border-hair tap-44 bg-card text-sub hover:text-ink hover:border-brand/40 transition-colors cursor-pointer"
                title="لوحة التحكم"
              >
                <Shield className="h-4 w-4" />
              </button>

              {/* بحث: حقل كامل لما المساحة تسمح، وأيقونة غير كده */}
              {searchInline ? (
                <button
                  onClick={() => setSearchModalOpen(true)}
                  className="hidden items-center gap-2 whitespace-nowrap rounded-lg border border-hair bg-card px-3 py-1.5 text-label text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground lg:flex cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">بحث سريع...</span>
                  <kbd className="shrink-0 rounded border border-border/60 bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    ⌘K
                  </kbd>
                </button>
              ) : (
                <button
                  onClick={() => setSearchModalOpen(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-hair tap-44 bg-card text-sub transition-colors hover:text-ink cursor-pointer"
                  aria-label="بحث"
                >
                  <Search className="h-4 w-4 text-primary" />
                </button>
              )}

              {/* الإشعارات */}
              <NotificationBell />

              {/* زر الثيم (مشترك موبايل وديسكتوب) */}
              <ThemeToggle />

            </div>

          </div>
        </div>
      </motion.header>

      {/* Mobile Side Drawer with Smooth Spring Animation */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="absolute inset-0 bg-black/60"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="absolute inset-y-0 right-0 w-[85%] max-w-xs bg-card border-l border-hair flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between p-4 border-b border-border/40 bg-primary/5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-primary text-primary-foreground">
                      <Bot className="h-[18px] w-[18px]" />
                    </div>
                    <div>
                      <h2 className="text-xs sm:text-sm font-bold text-foreground">
                        DTU
                      </h2>
                      <p className="text-[10px] text-muted-foreground">
                        منصتك الهندسية المتكاملة
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setMobileDrawerOpen(false)}
                    className="p-1.5 rounded-xl hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* بيانات الطالب — من أول تشغيل، وتتعدل من الإعدادات */}
                <button
                  type="button"
                  onClick={() => {
                    navigate("/settings#edit");
                    setMobileDrawerOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 border-b border-hair px-4 py-3 text-start cursor-pointer"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand-tint text-brand">
                    <UserRound className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body font-semibold text-ink">
                      {profileFirstName(profile?.fullName ?? '') || 'بياناتي'}
                    </span>
                    <span className="block truncate text-micro text-muted-ink">
                      {describeProfile(profile)}
                    </span>
                  </span>
                  <span className="shrink-0 text-micro font-semibold text-brand">تعديل</span>
                </button>

                {/* Mobile Navigation List */}
                <div className="p-3 space-y-1.5 overflow-y-auto max-h-[calc(100vh-130px)]">
                  {navItems.map((item, idx) => {
                    const isActive = location.pathname === item.path;
                    const Icon = item.icon;

                    return (
                      <motion.button
                        key={item.path}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        onClick={() => {
                          navigate(item.path);
                          setMobileDrawerOpen(false);
                        }}
                        className={`w-full flex items-center justify-between p-3 rounded-2xl text-right transition-all group cursor-pointer ${
                          isActive
                            ? "bg-primary text-primary-foreground font-bold"
                            : "hover:bg-accent/70 text-foreground/80"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`p-2 rounded-xl transition-colors shrink-0 ${
                              isActive
                                ? "bg-white/20 text-primary-foreground"
                                : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 text-right">
                            <div className="text-xs font-bold truncate">
                              {item.label}
                            </div>
                            <div
                              className={`text-[10px] truncate ${isActive ? "text-primary-foreground/80" : "text-muted-foreground"}`}
                            >
                              {item.desc}
                            </div>
                          </div>
                        </div>

                        <ChevronLeft
                          className={`h-4 w-4 shrink-0 transition-transform ${isActive ? "text-primary-foreground" : "text-muted-foreground/40 group-hover:-translate-x-1"}`}
                        />
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 m-3 rounded-2xl bg-accent/30 border border-border/40 text-center flex items-center justify-between">
                <p className="text-[11px] text-muted-foreground font-medium">
                  DTU © 2026
                </p>
                <ThemeToggle />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Search Modal */}
      <AnimatePresence>
        {searchModalOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-3">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchModalOpen(false)}
              className="fixed inset-0 bg-black/55"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-xl bg-card border border-border/60 rounded-2xl overflow-hidden z-10"
            >
              <div className="flex items-center px-4 border-b border-border/50 bg-accent/20">
                <Search className="h-4 w-4 text-primary shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في المواد والماتريال والصفحات..."
                  className="w-full bg-transparent px-3 py-3.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button
                  onClick={() => setSearchModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto p-2">
                {resultCount > 0 ? (
                  <div className="space-y-1">
                    {searchGroups.map((group) => (
                      <div key={group.key}>
                        <div className="px-2 pb-1 pt-1.5 text-[10px] font-semibold text-muted-foreground">
                          {group.label}
                        </div>
                        <div className="space-y-1">
                          {group.rows.map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.id}
                                onClick={() => handleSelectResult(item.path, item.isExternal)}
                                className="flex w-full items-center justify-between rounded-xl p-2.5 text-right transition-colors hover:bg-accent/60 group cursor-pointer"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Icon className="h-4 w-4" />
                                  </div>
                                  <div className="min-w-0 text-right">
                                    <div className="truncate text-xs font-bold text-foreground transition-colors group-hover:text-primary sm:text-sm">
                                      {item.title}
                                    </div>
                                    <div className="truncate text-[10px] text-muted-foreground">
                                      {item.category}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                                  <span>{item.isExternal ? 'فتح الرابط' : 'انتقال'}</span>
                                  {item.isExternal ? (
                                    <ExternalLink className="h-3 w-3" />
                                  ) : (
                                    <ArrowLeft className="h-3 w-3 rtl:rotate-0" />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-muted-foreground">
                    مفيش حاجة اسمها "{searchQuery}" في المواد ولا الماتريال ولا الصفحات
                  </div>
                )}
                <p className="px-2 pb-1 pt-2 text-center text-[10px] text-muted-foreground">
                  البحث بيغطي المواد والماتريال وصفحات التطبيق
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}