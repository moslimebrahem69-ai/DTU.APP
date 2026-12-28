import { useEffect, useCallback, useRef, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { openInNewTab } from '../utils/urlHelper';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  FileCheck2,
  ClipboardList,
  StickyNote,
  FolderOpen,
  Layers,
  Share2,
  Download,
  Check,
} from 'lucide-react';
import { subjectSetFor } from '../lib/subjectScope';
import { markSubjectOpened } from '../lib/subjectProgress';
import { batchSave, sizeLabel, type BatchFile } from '../lib/batchSave';
import { fileSizes, driveDownloadUrl } from '../lib/driveFile';
import { isSaved } from '../lib/materialCache';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useTheme } from '../contexts/ThemeContext';
import { DynamicMaterials } from './DynamicMaterials';
import { DriveFolderFiles } from '../components/College/DriveFolderFiles';
import { SavedSpace } from '../components/Materials/SavedSpace';

type MaterialRow = { name: string; url: string; type: string };

/* ExamAI: تطبيق تاني لصاحبه، بيحوّل المحاضرة لملخص وبطاقات وامتحان بيتصحح.
   مكانه هنا لأن الطالب واقف على مادة ومعاه ملفاتها، فالفكرة واضحة من غير شرح. */
const EXAM_AI_URL = 'https://exam-ai-1.lovable.app';

function PracticeCard() {
  return (
    <a
      href={EXAM_AI_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 rounded-2xl border border-hair bg-card p-3.5 transition-colors hover:border-brand/40"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
        <FileCheck2 className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-bold text-ink">اختبر نفسك على مادتك</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-sub">
          حوّل المحاضرة لملخص وبطاقات، وامتحان بيتصحح ويشرح كل سؤال.
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-brand">
        ExamAI
        <ExternalLink className="h-3.5 w-3.5" />
      </span>
    </a>
  );
}

/* تنزيل مادة كاملة: بيجمع ملفات كل فولدراتها، وبيقول المقاس قبل ما يبدأ،
   وبيسيب اللي محفوظ زي ما هو. زر صغير في سطر اسم المادة، مش كارت. */
function SubjectDownload({ files }: { files: BatchFile[] }) {
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [phase, setPhase] = useState<'idle' | 'confirm' | 'running' | 'done'>('idle');
  const [done, setDone] = useState(0);
  const [failed, setFailed] = useState<BatchFile[]>([]);

  const ids = files.map((f) => f.id).join(',');

  useEffect(() => {
    if (!files.length) return;
    let alive = true;
    void fileSizes(files.map((f) => f.id)).then((map) => {
      if (alive) setSizes(map);
    });
    void Promise.all(
      files.map(async (f) => [f.id, await isSaved(driveDownloadUrl(f.id))] as const),
    ).then((pairs) => {
      if (alive) setSaved(Object.fromEntries(pairs));
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  const bytes = files.reduce((sum, f) => sum + (sizes[f.id] || 0), 0);
  const allSaved = files.length > 0 && files.every((f) => saved[f.id] === true);
  const size = sizeLabel(bytes);

  const run = async (list: BatchFile[]) => {
    setPhase('running');
    setDone(0);
    setFailed([]);
    const res = await batchSave(list, (d) => setDone(d));
    const failedIds = new Set(res.failed.map((f) => f.id));
    setSaved((prev) => {
      const next = { ...prev };
      for (const f of list) if (!failedIds.has(f.id)) next[f.id] = true;
      return next;
    });
    setFailed(res.failed);
    setPhase('done');
  };

  if (!files.length) return null;

  if (phase === 'running') {
    return (
      <span className="shrink-0 text-[10px] font-semibold tabular-nums text-brand">
        جارٍ {done.toLocaleString('ar-EG')}/{files.length.toLocaleString('ar-EG')}
      </span>
    );
  }

  if (allSaved && phase !== 'confirm') {
    return (
      <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
        <Check className="h-3 w-3" />
        محفوظ
      </span>
    );
  }

  if (phase === 'done' && failed.length > 0) {
    return (
      <button
        type="button"
        onClick={() => void run(failed)}
        className="shrink-0 rounded-md px-1 py-0.5 text-[10px] font-semibold text-amber-600 hover:underline dark:text-amber-400 cursor-pointer"
      >
        فشل {failed.length.toLocaleString('ar-EG')} · جرّب تاني
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (phase === 'confirm') void run(files);
        else {
          setPhase('confirm');
          window.setTimeout(() => setPhase((p) => (p === 'confirm' ? 'idle' : p)), 5000);
        }
      }}
      className={`flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
        phase === 'confirm' ? 'border-brand bg-brand-tint text-brand' : 'border-hair text-sub hover:border-brand/40 hover:text-brand'
      }`}
      aria-label={`نزّل كل ملفات المادة (${files.length} ملف)`}
      title="نزّل كل ملفات المادة"
    >
      <Download className="h-3 w-3" />
      {phase === 'confirm' ? `${size || `${files.length.toLocaleString('ar-EG')} ملف`} — تنزّل؟` : 'المادة'}
    </button>
  );
}

const materialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  lectures: FileText,
  sheets: ClipboardList,
  sections: Layers,
  exams: FileCheck2,
  notes: StickyNote,
};

/** عدد الروابط بالعربي الصح: رابط واحد، رابطين، ٥ روابط، ١٥ رابط */
function countLabel(n: number): string {
  const num = n.toLocaleString('ar-EG');
  if (n === 1) return 'رابط واحد';
  if (n === 2) return 'رابطين';
  if (n >= 3 && n <= 10) return `${num} روابط`;
  return `${num} رابط`;
}

/** تقسيم روابط المادة: ملفات / امتحانات سابقة / نسخ قديمة */
function splitMaterials(materials: MaterialRow[] = []) {
  const files: MaterialRow[] = [];
  const exams: MaterialRow[] = [];
  const old: MaterialRow[] = [];
  for (const material of materials) {
    if (!material?.url) continue;
    if ((material.name || '').includes('قديم')) old.push(material);
    else if (material.type === 'exams') exams.push(material);
    else files.push(material);
  }
  return { files, exams, old };
}

function Pill({
  material,
  tone = 'brand',
}: {
  material: MaterialRow;
  tone?: 'brand' | 'amber' | 'muted';
}) {
  const Icon = materialIcons[material.type] || FileText;
  const tones = {
    brand:
      'border-hair bg-card text-ink hover:border-brand/50 hover:bg-brand-tint',
    amber:
      'border-amber-500/25 bg-amber-500/8 text-ink hover:border-amber-500/50 hover:bg-amber-500/15',
    muted:
      'border-hair bg-transparent text-sub hover:border-hair hover:bg-card',
  } as const;

  return (
    <button
      type="button"
      onClick={() => openInNewTab(material.url)}
      className={`group inline-flex w-full items-center gap-1.5 rounded-lg border px-2.5 tap-44 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${tones[tone]}`}
    >
      <Icon
        className={`h-3.5 w-3.5 shrink-0 ${
          tone === 'amber' ? 'text-amber-600 dark:text-amber-400' : tone === 'muted' ? 'text-muted-ink' : 'text-brand'
        }`}
      />
      <span className="min-w-0 flex-1 truncate text-start">{material.name}</span>
      <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
    </button>
  );
}

export function CollegeSubjectPage() {
  const { yearId, deptId } = useParams();
  const { hash } = useLocation();

  /* الشيب اللي في صفحة الماتريال بيوصل هنا بـ#course-<id>: بننزل على المادة
     نفسها ونعلّم عليها لحظة، بدل ما الشيب يفتح الصفحة من أولها. */
  useEffect(() => {
    if (!hash.startsWith('#course-')) return;
    /* المادة دي اتفتحت فعلًا: بتتسجل على الجهاز عشان سطر التقدّم في الرئيسية. */
    markSubjectOpened(hash.slice('#course-'.length));
    const el = document.getElementById(hash.slice(1));
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('ring-2', 'ring-brand/40', 'rounded-2xl');
    const timer = window.setTimeout(() => {
      el.classList.remove('ring-2', 'ring-brand/40', 'rounded-2xl');
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [hash]);
  const { t } = useTranslation();
  const { animationsEnabled } = useTheme();

  const filesRef = useRef<Record<string, BatchFile[]>>({});
  const [, setFilesVersion] = useState(0);
  const registerFiles = useCallback((courseKey: string, files: BatchFile[]) => {
    const prev = filesRef.current[courseKey] || [];
    const same = prev.length === files.length && prev.every((f, i) => f.id === files[i].id);
    if (same) return;
    filesRef.current = { ...filesRef.current, [courseKey]: files };
    setFilesVersion((v) => v + 1);
  }, []);

  /* المواد بتيجي من السجل المتحقق: فرقة أو قسم مالوش مجموعة = مفيش مواد. */
  const courses = subjectSetFor(yearId, deptId)?.semesters ?? null;

  if (!courses) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-sm mb-4">{t('comingSoon')}</p>
        <Link to="/college">
          <Button size="sm">العودة للماتريال</Button>
        </Link>
      </div>
    );
  }

  const deptName = deptId === 'renewable' ? 'طاقة متجددة' : t('mechatronics');
  const yearTitle =
    yearId === 'year1' ? t('year1') : yearId === 'year2' ? t('year2') : t('year3');
  const yearOrdinal =
    yearId === 'year1' ? 'الأولى' : yearId === 'year2' ? 'الثانية' : 'الثالثة';

  /** صف المادة: عمود ثابت لاسم المادة وعدّاد الروابط، وعمود تاني للروابط
   *  بيبدأ من نفس النقطة في كل صف. الموبايل كارت مستقل، والديسكتوب صف داخل لوحة واحدة. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderCourseRow = (course: Record<string, unknown>, index: number, currentSemester: string) => {
    const { files, exams, old } = splitMaterials(
      (course.materials as MaterialRow[]) || []
    );
    const total = files.length + exams.length;
    const courseKey = (course.id as string) || (course.name as string);

    /* مشاركة المادة: أيقونة صغيرة. لو المتصفح فيه Web Share بنستخدمه،
       وإلا واتساب برسالة قصيرة زي ما طالب بيبعتها لزميله. */
    const shareCourse = async () => {
      const id = (course.id as string) || (course.name as string);
      const name = course.name as string;
      const url = `${window.location.origin}/college/${yearId}/${deptId}#course-${id}`;
      const text = `ماتريال ${name} كلها هنا`;
      const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
      if (typeof nav.share === 'function') {
        try {
          await nav.share({ title: name, text, url });
        } catch {
          /* الطالب قفل نافذة المشاركة: مفيش حاجة تتعمل */
        }
        return;
      }
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
        '_blank',
        'noopener,noreferrer'
      );
    };

    return (
      <motion.div
        id={`course-${(course.id as string) || (course.name as string)}`}
        key={(course.id as string) || (course.name as string)}
        initial={animationsEnabled ? { y: 12, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: animationsEnabled ? Math.min(index, 8) * 0.03 : 0 }}
        className="rounded-2xl border border-hair bg-card p-3.5 transition-colors lg:grid lg:first:border-t-0 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-start lg:gap-x-6 lg:rounded-none lg:border-0 lg:border-t lg:border-hair lg:bg-transparent lg:p-0 lg:px-4 lg:py-3.5 lg:hover:bg-accent/20"
      >
        {/* عمود اسم المادة */}
        <div className="flex items-start justify-between gap-2 lg:block lg:pt-0.5">
          <div className="flex min-w-0 items-start gap-1.5">
            <h3 className="text-[13.5px] font-bold leading-snug text-ink">
              {course.name as string}
            </h3>
            <button
              type="button"
              onClick={() => void shareCourse()}
              aria-label={`شارك مادة ${course.name as string}`}
              title="شارك المادة"
              className="mt-0.5 shrink-0 rounded-lg p-1.5 text-muted-ink transition-colors hover:bg-accent/60 hover:text-brand cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
            <span className="mt-0.5 shrink-0">
              <SubjectDownload files={filesRef.current[courseKey] ?? []} />
            </span>
          </div>
          {total > 0 && (
            <span className="mt-0.5 shrink-0 rounded-md bg-accent/50 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-sub lg:mt-1.5 lg:inline-block">
              {countLabel(total)}
            </span>
          )}
        </div>

        {/* عمود الروابط */}
        <div className="mt-2.5 space-y-2.5 lg:mt-0">
          {files.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5">
                <FolderOpen className="h-3 w-3 text-muted-ink" />
                <span className="text-[10px] font-semibold text-muted-ink">الملفات</span>
                <span className="text-[11.5px] font-bold tabular-nums text-muted-ink/80">
                  {files.length.toLocaleString('ar-EG')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {files.map((material, i) => (
                  <Pill key={i} material={material} />
                ))}
              </div>
              {/* كل فولدر درايف بيفتح ملفاته تحت اسمه، والرابط فوق زي ما هو */}
              {/* ملفات الفولدر نفسه: القايمة بتيجي من الفولدر وبتحمل اسمه وعدده
                  جواها، فمفيش عنوان تاني فوقها بيكرر اسم الشيب. */}
              {files
                .filter((material) => /\/folders\//.test(material.url || ''))
                .map((material, i) => (
                  <DriveFolderFiles
                    key={`f-${i}`}
                    folderUrl={material.url}
                    onFiles={(list) => registerFiles(courseKey, [...(filesRef.current[courseKey] || []).filter((f) => !list.some((n) => n.id === f.id)), ...list])}
                  />
                ))}
            </div>
          )}

          {exams.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5">
                <FileCheck2 className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                  الامتحانات السابقة
                </span>
                <span className="text-[11.5px] font-bold tabular-nums text-amber-700/80 dark:text-amber-400/80">
                  {exams.length.toLocaleString('ar-EG')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {exams.map((material, i) => (
                  <Pill key={i} material={material} tone="amber" />
                ))}
              </div>
              {exams
                .filter((material) => /\/folders\//.test(material.url || ''))
                .map((material, i) => (
                  <DriveFolderFiles
                    key={i}
                    folderUrl={material.url}
                    onFiles={(list) => registerFiles(courseKey, [...(filesRef.current[courseKey] || []).filter((f) => !list.some((n) => n.id === f.id)), ...list])}
                  />
                ))}
            </div>
          )}

          {old.length > 0 && (
            <details className="group/old">
              <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-[11px] font-semibold text-sub hover:text-ink">
                <span className="transition-transform group-open/old:rotate-90">›</span>
                نسخ قديمة ({old.length.toLocaleString('ar-EG')})
              </summary>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {old.map((material, i) => (
                  <Pill key={i} material={material} tone="muted" />
                ))}
              </div>
            </details>
          )}

          {/* مواد المنصة المضافة من لوحة الإدارة */}
          <DynamicMaterials
            academicYear={yearId || 'year1'}
            department={deptId || 'mechatronics'}
            semester={currentSemester}
            courseName={course.name as string}
          />
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-3 pb-8 pt-1">
      <motion.div
        initial={animationsEnabled ? { y: 10, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        className="space-y-1.5"
      >
        <Link to="/college" className="inline-block">
          <Button variant="ghost" size="sm" className="h-7 px-1.5 text-[11px] text-muted-ink">
            <ArrowLeft className="mr-1 h-3 w-3 rtl:ml-1 rtl:rotate-180" />
            العودة للماتريال
          </Button>
        </Link>

        <div>
          <h1 className="text-[19px] font-bold leading-tight text-ink sm:text-2xl">
            ماتريال الفرقة {yearOrdinal}
          </h1>
          <p className="mt-0.5 text-[11.5px] text-sub">
            {deptName} · {yearTitle} · كل الملفات والامتحانات لكل مادة في مكان واحد
          </p>
          <SavedSpace />
        </div>
      </motion.div>

      <PracticeCard />

      <Tabs defaultValue="semester1" dir="rtl" className="w-full">
        <TabsList className="mb-3 grid h-9 w-full grid-cols-2 rounded-xl border border-hair bg-accent/40 p-0.5">
          <TabsTrigger value="semester1" className="tap-44 rounded-lg text-[11.5px] font-semibold text-sub data-[state=active]:bg-brand data-[state=active]:text-brand-ink data-[state=active]:shadow-sm">الترم الأول</TabsTrigger>
          <TabsTrigger value="semester2" className="tap-44 rounded-lg text-[11.5px] font-semibold text-sub data-[state=active]:bg-brand data-[state=active]:text-brand-ink data-[state=active]:shadow-sm">الترم الثاني</TabsTrigger>
        </TabsList>

        <TabsContent value="semester1">
          <div className="space-y-2.5 lg:space-y-0 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-hair lg:bg-card">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {(courses.semester1 as unknown as Record<string, unknown>[]).map((course, index) =>
              renderCourseRow(course, index, 'first')
            )}
          </div>
        </TabsContent>

        <TabsContent value="semester2">
          <div className="space-y-2.5 lg:space-y-0 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-hair lg:bg-card">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {(courses.semester2 as unknown as Record<string, unknown>[]).map((course, index) =>
              renderCourseRow(course, index, 'second')
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
