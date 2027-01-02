import { Bookmark, BookmarkCheck, Download, FileText, Loader2 } from 'lucide-react';
import { formatBytes } from '../../lib/materialCache';

/**
 * صف ملف واحد في قايمة الماتريال: الاسم والحجم وحالة الحفظ، وعلى اليمين
 * نزّل واحفظ. الصف كله بيتفتح في العارض — الاسم أكبر إجراء في الصف، فمش
 * محتاج زرار «افتح» تالت واخد عرض على حساب الاسم.
 *
 * نفس الصف بيتستخدم في ملفات درايف والملفات المرفوعة، عشان الطالب يلاقي
 * نفس الشكل على كل ملف مهما كان مصدره.
 */
export function FileRow({
  name,
  size = 0,
  saved = false,
  progress,
  onOpen,
  onDownload,
  onToggleSave,
}: {
  name: string;
  size?: number;
  saved?: boolean;
  progress?: number;
  onOpen: () => void;
  onDownload: () => void;
  onToggleSave: () => void;
}) {
  const saving = progress !== undefined;

  /* الأيقونات 36px على الموبايل (مساحة إصبع) و28px على الديسكتوب. */
  const iconAction =
    'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sub transition-colors hover:bg-accent hover:text-brand cursor-pointer sm:h-7 sm:w-7';

  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-hair bg-card pe-0.5 ps-2 transition-colors hover:border-brand/40">
      <button
        type="button"
        onClick={onOpen}
        title={`افتح ${name}`}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-1.5 text-start"
      >
        <FileText className="h-3.5 w-3.5 shrink-0 text-brand" />
        <span
          className="min-w-0 flex-1 truncate text-[13px] font-bold leading-tight text-ink"
          dir="auto"
        >
          {name}
        </span>
        {size > 0 && (
          <span className="shrink-0 text-[11px] font-semibold tabular-nums text-muted-ink">
            {formatBytes(size)}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={onDownload}
        title="نزّل الملف على الجهاز"
        aria-label={`نزّل ${name}`}
        className={iconAction}
      >
        <Download className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
      </button>

      {/* الحفظ على الجهاز مش تنزيل: علامة مرجعية والحالات التلاتة شكلها
          مختلف — مش محفوظ، بيتحفظ، محفوظ. */}
      <button
        type="button"
        onClick={onToggleSave}
        title={saved ? 'امسح النسخة المحفوظة من الجهاز' : 'احفظه جوه التطبيق للمذاكرة من غير نت'}
        aria-label={saved ? `امسح النسخة المحفوظة من ${name}` : `احفظ ${name} للمذاكرة من غير نت`}
        aria-pressed={saved}
        className={`${iconAction} ${
          saved ? 'text-emerald-600 dark:text-emerald-400' : ''
        }`}
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin sm:h-3.5 sm:w-3.5" />
        ) : saved ? (
          <BookmarkCheck className="h-4 w-4 fill-current sm:h-3.5 sm:w-3.5" />
        ) : (
          <Bookmark className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        )}
      </button>
    </div>
  );
}
