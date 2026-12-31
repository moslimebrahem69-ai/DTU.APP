import { useState, useEffect, useCallback } from "react";
import { RowsSkeleton } from '../components/Common/Skeleton';
import { supabase } from "../lib/supabase";
import { trackMaterialView } from "../lib/trackView";
import {
  FileText,
  Download,
  ExternalLink,
  Loader2,
  AlertCircle,
  FolderOpen,
  Video,
  Image as ImageIcon,
  Play,
  Eye,
  X,
  WifiOff,
  CheckCircle2,
  CloudDownload,
  BookOpen,
} from "lucide-react";
import { MaterialViewer } from "../components/Materials/MaterialViewer";
import { downloadMaterial } from "../lib/download";
import {
  announceSavedChange,
  askPersistentStorage,
  formatBytes,
  isSaved,
  removeMaterial,
  saveMaterial,
} from "../lib/materialCache";
import { isCacheable, isFolderLink } from "../lib/platform";
import { motion, AnimatePresence } from "framer-motion";

interface DynamicMaterialsProps {
  academicYear: string;
  department: string;
  semester: string;
  courseName: string;
}

interface MaterialItem {
  id: string;
  title: string;
  category: string;
  file_url: string;
  views_count?: number;
  unique_views_count?: number;
  created_at: string;
}

type MediaKind = "video" | "image" | "document" | "link";

/** بعض العناوين بتكتب عربي ولاتيني ملزوقين (كتاب الPLC)، فبيتقرأوا كلمة واحدة.
 *  بنفصلهم بمسافة، ولو العربي بينتهي بـ«ال» بنحط كشيدة عشان العربية تفضل صح. */
function readableTitle(title: string): string {
  if (!title) return title;
  return title
    .replace(/([\u0600-\u06FF])([A-Za-z0-9])/g, '$1 $2')
    .replace(/([A-Za-z0-9])([\u0600-\u06FF])/g, '$1 $2')
    .replace(/\u0627\u0644 (?=[A-Za-z0-9])/g, '\u0627\u0644\u0640 ');
}


const CATEGORY_LABELS: Record<string, string> = {
  lecture: "محاضرة",
  section: "سكشن",
  sheet: "شيت",
  sheet_solution: "حل شيت",
  summary: "ملخص / مراجعة",
  exam: "امتحان سابق",
  quiz: "كويز",
  video: "فيديو شرح",
  image: "صور / سبورة",
};

function detectMediaKind(url: string, category: string): MediaKind {
  const lower = url.toLowerCase();
  if (
    category === "video" ||
    /\.(mp4|webm|mov|mkv|avi)(\?.*)?$/.test(lower) ||
    lower.includes("youtube.com") ||
    lower.includes("youtu.be")
  ) {
    return "video";
  }
  if (
    category === "image" ||
    /\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/.test(lower)
  ) {
    return "image";
  }
  if (lower.includes("supabase.co/storage")) {
    return "document";
  }
  return "link";
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const vParam = parsed.searchParams.get("v");
      if (vParam) return `https://www.youtube.com/embed/${vParam}`;
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.replace("/shorts/", "");
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function DynamicMaterials({
  academicYear,
  department,
  semester,
  courseName,
}: DynamicMaterialsProps) {
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeMedia, setActiveMedia] = useState<MaterialItem | null>(null);
  const [viewerItem, setViewerItem] = useState<MaterialItem | null>(null);
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});
  const [savingMap, setSavingMap] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [offline, setOffline] = useState(typeof navigator !== "undefined" ? !navigator.onLine : false);
  const [fromCacheList, setFromCacheList] = useState(false);

  useEffect(() => {
    const cacheKey = `dtu-materials:${academicYear}:${department}:${semester}:${courseName}`;

    async function fetchDynamicMaterials() {
      try {
        setLoading(true);
        setError(null);

        /* من غير نت: القائمة المحفوظة فورًا بدل ما ندور على الشبكة */
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            setMaterials(JSON.parse(cached) as MaterialItem[]);
            setFromCacheList(true);
            return;
          }
        }

        const { data, error: fetchError } = await Promise.race([
          supabase
          .from("materials")
          .select("*")
          .eq("academic_year", academicYear)
          .eq("department", department)
          .eq("semester", semester)
          .eq("course_name", courseName)
          .order("created_at", { ascending: false }),
          /* شبكة بطيئة أو مقطوعة: منستناش للأبد */
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error("timeout")), 8000),
          ),
        ]);

        if (fetchError) throw fetchError;
        const rows = (data as MaterialItem[]) || [];
        setMaterials(rows);
        setFromCacheList(false);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(rows));
        } catch {
          /* التخزين ممتلئ: القائمة بتشتغل من الشبكة عادي */
        }
      } catch (err: unknown) {
        /* من غير نت: بنعرض آخر نسخة محفوظة من القائمة بدل شاشة فاضية */
        try {
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            setMaterials(JSON.parse(cached) as MaterialItem[]);
            setFromCacheList(true);
            setError(null);
            return;
          }
        } catch {
          /* مفيش نسخة محفوظة */
        }
        const errorMsg =
          err instanceof Error ? err.message : "حدث خطأ أثناء جلب الملفات.";
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    }

    if (courseName) {
      fetchDynamicMaterials();
    }
  }, [academicYear, department, semester, courseName]);

  /* حالة الحفظ لكل ملف: بنقراها بعد ما القائمة توصل، وبعد أي حفظ —
     بما فيهم الحفظ التلقائي لما الطالب يفتح ملف لأول مرة. */
  useEffect(() => {
    let alive = true;
    const read = async () => {
      const entries = await Promise.all(
        materials
          .filter((m) => isCacheable(m.file_url))
          .map(async (m) => [m.id, await isSaved(m.file_url)] as const),
      );
      if (!alive) return;
      setSavedMap(Object.fromEntries(entries));
    };
    void read();
    const onChange = () => void read();
    window.addEventListener("dtu-saved-changed", onChange);
    return () => {
      alive = false;
      window.removeEventListener("dtu-saved-changed", onChange);
    };
  }, [materials]);

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleSave = useCallback(async (item: MaterialItem) => {
    if (savedMap[item.id]) {
      await removeMaterial(item.file_url);
      setSavedMap((prev) => ({ ...prev, [item.id]: false }));
      announceSavedChange();
      setToast("اتشال من الجهاز.");
      return;
    }
    setSavingMap((prev) => ({ ...prev, [item.id]: 0.01 }));
    try {
      await askPersistentStorage();
      const size = await saveMaterial(item.file_url, (received, total) => {
        const ratio = total > 0 ? received / total : 0.5;
        setSavingMap((prev) => ({ ...prev, [item.id]: Math.min(0.99, ratio) }));
      });
      setSavedMap((prev) => ({ ...prev, [item.id]: true }));
      announceSavedChange();
      setToast(`اتحفظ على الجهاز — ${formatBytes(size)}. بيفتح من غير نت.`);
    } catch {
      setToast("مش قادرين نحفظ الملف دلوقتي. جرّب تاني وانت على شبكة.");
    } finally {
      setSavingMap((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  }, [savedMap]);

  const handleDownload = useCallback(async (item: MaterialItem) => {
    const outcome = await downloadMaterial(item.file_url, item.title);
    if (outcome === "needs-update") {
      setToast("التنزيل على الجهاز محتاج نسخة أحدث من التطبيق. حدّث التطبيق الأول.");
    } else if (outcome === "failed") {
      setToast("الملف مش محفوظ ومفيش نت. حمّله للمذاكرة أول ما تلاقي شبكة.");
    } else {
      setToast("الملف اتنزّل على جهازك.");
    }
  }, []);

  const trackView = (id: string) => {
    let isUnique = false;
    try {
      const raw = localStorage.getItem("dtu-viewed-materials");
      const viewedIds: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      isUnique = !viewedIds.includes(id);
    } catch {
      isUnique = false;
    }

    setMaterials((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              views_count: (m.views_count || 0) + 1,
              unique_views_count:
                (m.unique_views_count || 0) + (isUnique ? 1 : 0),
            }
          : m
      )
    );

    void trackMaterialView(id);
  };

  if (loading) {
    return (
      <RowsSkeleton rows={2} />
    );
  }

  if (error) {
    return (
      <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center gap-2 text-xs">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (materials.length === 0) {
    return null;
  }

  return (
    <>
      <div className="space-y-2 rounded-xl border border-dashed border-hair bg-accent/20 p-2.5">
        <div className="flex items-center gap-1.5">
          <FolderOpen className="w-3.5 h-3.5 text-muted-ink" />
          <h4 className="text-[10px] font-semibold text-muted-ink">
            مضاف حديثاً
          </h4>
          <span className="rounded bg-emerald-500/12 px-1 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
            جديد
          </span>
          <span className="text-[11.5px] font-bold tabular-nums text-muted-ink/80">
            {materials.length.toLocaleString('ar-EG')}
          </span>
        </div>

        {(offline || fromCacheList) && (
          <div className="mb-1.5 flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5">
            <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-[11px] leading-snug text-amber-700 dark:text-amber-300">
              {offline
                ? "مفيش نت. الماتريال المحفوظة بتفتح عادي، واللي مش محفوظ هيحتاج شبكة."
                : "بتقرا القائمة من نسخة محفوظة على الجهاز."}
            </p>
          </div>
        )}

        <div className="space-y-1.5">
          {materials.map((item, index) => {
            const kind = detectMediaKind(item.file_url, item.category);

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="p-2 rounded-lg bg-card border border-hair hover:border-brand/40 transition-all flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      kind === "video"
                        ? "bg-rose-500/10 text-rose-500"
                        : kind === "image"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {kind === "video" ? (
                      <Video className="w-4 h-4" />
                    ) : kind === "image" ? (
                      <ImageIcon className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </div>

                  <div className="overflow-hidden">
                    <p className="font-bold text-xs sm:text-sm truncate text-foreground">
                      {readableTitle(item.title)}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span>{CATEGORY_LABELS[item.category] || item.category}</span>
                      {isFolderLink(item.file_url) && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <WifiOff className="w-3 h-3" /> فولدر — محتاج نت
                          </span>
                        </>
                      )}
                      {savedMap[item.id] && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            محفوظ
                          </span>
                        </>
                      )}
                      {(item.views_count || 0) > 0 && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3 h-3" /> {item.views_count}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {kind === "video" || kind === "image" ? (
                    <button
                      type="button"
                      onClick={() => {
                        trackView(item.id);
                        setActiveMedia(item);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-hair bg-transparent text-[11px] font-semibold text-sub hover:border-brand/40 hover:text-brand transition-colors flex items-center gap-1"
                    >
                      {kind === "video" ? "شاهد" : "اعرض"}
                      {kind === "video" ? <Play className="w-3 h-3 fill-current" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  ) : isFolderLink(item.file_url) ? (
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackView(item.id)}
                      className="px-2.5 py-1 rounded-lg border border-hair bg-transparent text-[11px] font-semibold text-sub hover:border-brand/40 hover:text-brand transition-colors flex items-center gap-1"
                    >
                      فتح الفولدر
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          trackView(item.id);
                          setViewerItem(item);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-hair bg-transparent text-[11px] font-semibold text-sub hover:border-brand/40 hover:text-brand transition-colors flex items-center gap-1"
                      >
                        افتح
                        <BookOpen className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDownload(item)}
                        className="px-2.5 py-1 rounded-lg border border-hair bg-transparent text-[11px] font-semibold text-sub hover:border-brand/40 hover:text-brand transition-colors flex items-center gap-1"
                      >
                        نزّل
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleSave(item)}
                        title={savedMap[item.id] ? "امسح النسخة المحفوظة" : "حمّله للمذاكرة من غير نت"}
                        aria-label={savedMap[item.id] ? "امسح النسخة المحفوظة" : "حمّله للمذاكرة من غير نت"}
                        className={`grid h-7 w-7 place-items-center rounded-lg border transition-colors ${
                          savedMap[item.id]
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "border-hair text-sub hover:border-brand/40 hover:text-brand"
                        }`}
                      >
                        {savingMap[item.id] !== undefined ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : savedMap[item.id] ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <CloudDownload className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Inline Student Media Modal */}
      <AnimatePresence>
        {activeMedia && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border rounded-3xl max-w-3xl w-full p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-border/50">
                <div className="overflow-hidden">
                  <h4 className="font-bold text-sm sm:text-base truncate">
                    {activeMedia.title}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {CATEGORY_LABELS[activeMedia.category] || activeMedia.category}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={activeMedia.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-accent text-foreground rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    فتح خارجي <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveMedia(null)}
                    className="p-1.5 rounded-lg hover:bg-accent"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="max-h-[75vh] overflow-auto flex items-center justify-center bg-black/30 rounded-2xl p-2">
                {detectMediaKind(activeMedia.file_url, activeMedia.category) === "image" ? (
                  <img
                    src={activeMedia.file_url}
                    alt={activeMedia.title}
                    className="max-h-[68vh] w-auto rounded-xl object-contain"
                  />
                ) : getYouTubeEmbedUrl(activeMedia.file_url) ? (
                  <iframe
                    src={getYouTubeEmbedUrl(activeMedia.file_url) || ""}
                    title={activeMedia.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full aspect-video rounded-xl border-0"
                  />
                ) : (
                  <video
                    src={activeMedia.file_url}
                    controls
                    autoPlay
                    className="max-h-[68vh] w-full rounded-xl"
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {viewerItem && (
        <MaterialViewer
          url={viewerItem.file_url}
          name={viewerItem.title}
          title={readableTitle(viewerItem.title)}
          onClose={() => setViewerItem(null)}
          onDownload={() => void handleDownload(viewerItem)}
        />
      )}

      {toast && (
        <div className="fixed inset-x-3 bottom-24 z-[90] mx-auto max-w-md rounded-xl border border-hair bg-card px-3 py-2 text-center text-[11px] font-semibold text-ink shadow-lg">
          {toast}
        </div>
      )}
    </>
  );
}