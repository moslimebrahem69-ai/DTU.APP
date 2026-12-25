import { useParams, Link } from 'react-router-dom';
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
} from 'lucide-react';
import {
  year1MechatronicsCourses,
  year3MechatronicsCourses,
  year2MechatronicsCourses,
  year1RenewableCourses,
} from '../data/collegeData';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useTheme } from '../contexts/ThemeContext';
import { DynamicMaterials } from './DynamicMaterials';

type MaterialRow = { name: string; url: string; type: string };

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
      className={`group inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${tones[tone]}`}
    >
      <Icon
        className={`h-3.5 w-3.5 shrink-0 ${
          tone === 'amber' ? 'text-amber-600 dark:text-amber-400' : tone === 'muted' ? 'text-muted-ink' : 'text-brand'
        }`}
      />
      <span className="max-w-[9.5rem] truncate">{material.name}</span>
      <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" />
    </button>
  );
}

export function CollegeSubjectPage() {
  const { yearId, deptId } = useParams();
  const { t } = useTranslation();
  const { animationsEnabled } = useTheme();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getCourseData = (): any => {
    if (deptId === 'mechatronics') {
      if (yearId === 'year1') return year1MechatronicsCourses;
      if (yearId === 'year2') return year2MechatronicsCourses;
      if (yearId === 'year3') return year3MechatronicsCourses;
    } else if (deptId === 'renewable') {
      if (yearId === 'year1') return year1RenewableCourses;
    }
    return null;
  };

  const courses = getCourseData();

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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderCourseCard = (course: Record<string, unknown>, index: number, currentSemester: string) => {
    const { files, exams, old } = splitMaterials(
      (course.materials as MaterialRow[]) || []
    );
    const total = files.length + exams.length;

    return (
      <motion.div
        key={(course.id as string) || (course.name as string)}
        initial={animationsEnabled ? { y: 12, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: animationsEnabled ? index * 0.04 : 0 }}
        className="mb-3 break-inside-avoid rounded-2xl border border-hair bg-card p-3.5"
      >
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <h3 className="text-[13.5px] font-bold leading-snug text-ink">
            {course.name as string}
          </h3>
          {total > 0 && (
            <span className="mt-0.5 shrink-0 rounded-md bg-accent/50 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-sub">
              {countLabel(total)}
            </span>
          )}
        </div>

        {files.length > 0 && (
          <div className="mb-2">
            <div className="mb-1.5 flex items-center gap-1.5">
              <FolderOpen className="h-3 w-3 text-muted-ink" />
              <span className="text-[10px] font-semibold text-muted-ink">الملفات</span>
              <span className="text-[10px] font-bold tabular-nums text-muted-ink/70">
                {files.length.toLocaleString('ar-EG')}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {files.map((material, i) => (
                <Pill key={i} material={material} />
              ))}
            </div>
          </div>
        )}

        {exams.length > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
              <FileCheck2 className="h-3 w-3" />
              الامتحانات السابقة
              <span className="font-bold tabular-nums opacity-70">
                {exams.length.toLocaleString('ar-EG')}
              </span>
            </span>
            {exams.map((material, i) => (
              <Pill key={i} material={material} tone="amber" />
            ))}
          </div>
        )}

        {old.length > 0 && (
          <details className="group/old mt-1">
            <summary className="flex cursor-pointer list-none items-center gap-1 text-[10.5px] font-semibold text-muted-ink hover:text-sub">
              <span className="transition-transform group-open/old:rotate-90">›</span>
              نسخ قديمة ({old.length.toLocaleString('ar-EG')})
            </summary>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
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
        </div>
      </motion.div>

      <Tabs defaultValue="semester1" className="w-full">
        <TabsList className="mb-3 grid h-9 w-full grid-cols-2 rounded-xl border border-hair bg-accent/40 p-0.5">
          <TabsTrigger value="semester1" className="rounded-lg text-[11.5px] font-semibold text-sub data-[state=active]:bg-brand data-[state=active]:text-brand-ink data-[state=active]:shadow-sm">الترم الأول</TabsTrigger>
          <TabsTrigger value="semester2" className="rounded-lg text-[11.5px] font-semibold text-sub data-[state=active]:bg-brand data-[state=active]:text-brand-ink data-[state=active]:shadow-sm">الترم الثاني</TabsTrigger>
        </TabsList>

        <TabsContent value="semester1">
          <div className="columns-1 gap-3 lg:columns-2">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {courses.semester1.map((course: Record<string, unknown>, index: number) =>
              renderCourseCard(course, index, 'first')
            )}
          </div>
        </TabsContent>

        <TabsContent value="semester2">
          <div className="columns-1 gap-3 lg:columns-2">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {courses.semester2.map((course: Record<string, unknown>, index: number) =>
              renderCourseCard(course, index, 'second')
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
