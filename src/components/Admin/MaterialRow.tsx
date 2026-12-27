import { Bell, Edit3, Eye, FileText, Image as ImageIcon, Loader2, Trash2, Video } from "lucide-react";
import { CATEGORY_LABELS, DEPT_LABELS, SEMESTER_LABELS, YEAR_LABELS } from "../../lib/adminLabels";

const nf = new Intl.NumberFormat("ar-EG");

export type MediaKind = "video" | "image" | "file";

export interface MaterialRowItem {
  id: string;
  title: string;
  category: string;
  department: string;
  academic_year: string;
  semester: string;
  course_name: string;
  file_url: string;
  views_count: number;
  unique_views_count: number;
}

/**
 * صف الماتريال: اسم تقراه في لمحة، سطر بيانات هادي تحته،
 * ورقم الفتح بيظهر بس لما يكون فيه فتح — الصفوف الفاضية تفضل ساكتة.
 * الأفعال أيقونات باهتة، مش أزرار ملوّنة مكرّرة في كل صف.
 */
export function MaterialRow({
  item,
  kind,
  deleting,
  onNotify,
  onPreview,
  onEdit,
  onDelete,
}: {
  item: MaterialRowItem;
  kind: MediaKind;
  deleting: boolean;
  onNotify: () => void;
  onPreview: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const opens = item.views_count || 0;
  const students = item.unique_views_count || 0;
  const meta = [
    item.course_name,
    YEAR_LABELS[item.academic_year] || item.academic_year,
    DEPT_LABELS[item.department] || item.department,
    SEMESTER_LABELS[item.semester] || item.semester,
  ].filter(Boolean);

  return (
    <div className="group flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 transition-colors hover:bg-canvas/60">
      <div
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
          kind === "video"
            ? "bg-rose-500/10 text-rose-500"
            : kind === "image"
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-brand/10 text-brand"
        }`}
      >
        {kind === "video" ? (
          <Video className="h-4 w-4" />
        ) : kind === "image" ? (
          <ImageIcon className="h-4 w-4" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="line-clamp-2 min-w-0 text-body-sm font-semibold text-ink sm:line-clamp-1">{item.title}</h3>
          {opens > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/10 px-1.5 py-0.5 text-micro font-semibold tabular-nums text-brand">
              <Eye className="h-3 w-3" />
              {nf.format(opens)}
            </span>
          ) : null}
          <span className="hidden shrink-0 rounded-full bg-canvas px-1.5 py-0.5 text-micro font-medium text-muted-ink sm:inline">
            {CATEGORY_LABELS[item.category] || item.category}
          </span>
        </div>
        <p className="mt-0.5 truncate text-micro text-muted-ink">
          {meta.join(" · ")}
          {opens > 0 ? (students > 0 ? ` · ${nf.format(students)} طالب` : "") : " · لسه محدش فتحه"}
        </p>
      </div>

      <div className="ms-auto flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={onNotify}
          title="نبّه الطلبة عن الماتريال ده"
          aria-label="نبّه الطلبة عن الماتريال ده"
          className="grid h-8 w-8 place-items-center rounded-lg text-muted-ink transition-colors hover:bg-brand/10 hover:text-brand"
        >
          <Bell className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onPreview}
          title="معاينة"
          aria-label="معاينة"
          className="grid h-8 w-8 place-items-center rounded-lg text-muted-ink transition-colors hover:bg-canvas hover:text-ink"
        >
          <Eye className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onEdit}
          title="تعديل"
          aria-label="تعديل"
          className="grid h-8 w-8 place-items-center rounded-lg text-muted-ink transition-colors hover:bg-canvas hover:text-ink"
        >
          <Edit3 className="h-4 w-4" />
        </button>

        <button
          type="button"
          disabled={deleting}
          onClick={onDelete}
          title="حذف"
          aria-label="حذف"
          className="grid h-8 w-8 place-items-center rounded-lg text-muted-ink transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
        >
          {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
