import { BookOpen, Bookmark, BookmarkCheck, Download, FileText, Loader2 } from 'lucide-react';
import { formatBytes } from '../../lib/materialCache';

/**
 * صف ملف واحد في قايمة الماتريال: الاسم والحجم وحالة الحفظ، وتحتهم
 * افتح / نزّل / احفظ للمذاكرة. نفس الصف بيتستخدم في ملفات درايف والملفات
 * المرفوعة، عشان الطالب يلاقي نفس الأزرار على كل ملف مهما كان مصدره.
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
  const action =
    'inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold transition-colors';

  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-hair bg-card px-2.5 py-1.5 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <FileText className="h-3.5 w-3.5 shrink-0 text-brand" />
        <div className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 truncate text-[12px] font-semibold text-ink" dir="auto">
            {name}
          </span>
          {size > 0 && (
            <span className="shrink-0 text-[11.5px] font-semibold tabular-nums text-muted-ink">
              {formatBytes(size)}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-start gap-1 sm:flex-none" dir="rtl">
        <button
          type="button"
          onClick={onOpen}
          className={`${action} border-hair text-sub hover:border-brand/40 hover:text-brand`}
        >
          افتح
          <BookOpen className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onDownload}
          className={`${action} border-hair text-sub hover:border-brand/40 hover:text-brand`}
        >
          نزّل
          <Download className="h-3.5 w-3.5" />
        </button>
        {/* الحفظ على الجهاز مش تنزيل: علامة مرجعية ونص واضح، والحالات
            التلاتة شكلها مختلف — مش محفوظ، بيتحفظ، محفوظ. */}
        <button
          type="button"
          onClick={onToggleSave}
          title={saved ? 'امسح النسخة المحفوظة من الجهاز' : 'احفظه جوه التطبيق للمذاكرة من غير نت'}
          aria-label={saved ? 'امسح النسخة المحفوظة' : 'احفظه للمذاكرة من غير نت'}
          aria-pressed={saved}
          className={`${action} min-w-[4.25rem] justify-center ${
            saved
              ? 'border-emerald-500/35 bg-emerald-500/12 font-bold text-emerald-700 dark:text-emerald-400'
              : 'border-hair text-sub hover:border-brand/40 hover:text-brand'
          }`}
        >
          {saving ? (
            <>
              بيتحفظ
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            </>
          ) : saved ? (
            <>
              محفوظ
              <BookmarkCheck className="h-3.5 w-3.5 fill-current" />
            </>
          ) : (
            <>
              احفظ
              <Bookmark className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
