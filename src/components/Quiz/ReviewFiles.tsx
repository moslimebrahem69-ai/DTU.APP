import { Download, FileText, FolderDown } from 'lucide-react';
import { COURSE_FILES, formatFileSize } from '../../data/courseFiles';

const ar = (n: number) => n.toLocaleString('ar-EG');

/* ملفات المراجعة والامتحانات: بتتحمّل PDF زي ما هي، مش بتتفتح جوه الصفحة،
   عشان الطالب يفتحها على أي قارئ ويطبعها لو حب. */
export function ReviewFiles({ compact }: { compact?: boolean }) {
  const files = compact ? COURSE_FILES.slice(0, 2) : COURSE_FILES;

  return (
    <section className="mb-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <FolderDown className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">ملفات المراجعة والامتحانات</h2>
        </div>
        <span className="text-micro text-muted-ink">{ar(files.length)} ملف PDF</span>
      </div>

      <div className="divide-y divide-hair overflow-hidden rounded-2xl border border-hair bg-card">
        {files.map((file) => (
          <a
            key={file.id}
            href={file.url}
            download
            className="tap-44 flex items-center gap-2.5 px-3 py-2.5 transition-colors hover:bg-brand-tint/40"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
              <FileText className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body-sm font-semibold text-ink">{file.title}</span>
              <span className="mt-0.5 block text-[10px] text-muted-ink tnum">
                PDF · {formatFileSize(file.sizeBytes)}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-hair bg-canvas px-2 py-1 text-micro font-semibold text-ink">
              <Download className="h-3 w-3" />
              نزّل
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
