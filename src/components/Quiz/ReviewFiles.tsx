import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, FileText, FolderDown } from 'lucide-react';
import { EXAM_FILES, formatFileSize, type ExamFile } from '../../data/examFiles';
import { MaterialViewer } from '../Materials/MaterialViewer';
import { downloadMaterial } from '../../lib/download';

const ar = (n: number) => n.toLocaleString('ar-EG');

/* ملفات المراجعة والامتحانات — مكانها الوحيد هنا في قسم الاختبارات.
   الضغط على الملف (أو على العين) بيفتحه جوه التطبيق، والتنزيل اختياري. */
export function ReviewFiles() {
  const [viewerFile, setViewerFile] = useState<ExamFile | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handleDownload = useCallback(async (file: ExamFile) => {
    const outcome = await downloadMaterial(file.url, file.title);
    if (outcome === 'needs-update') {
      setToast('التنزيل على الجهاز محتاج نسخة أحدث من التطبيق. حدّث التطبيق الأول.');
    } else if (outcome === 'failed') {
      setToast('مفيش نت والملف مش محفوظ. جرّب تاني لما تلاقي شبكة.');
    } else {
      setToast('الملف اتنزّل على جهازك.');
    }
  }, []);

  return (
    <section className="mb-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <FolderDown className="h-4 w-4 text-brand" />
          <h2 className="text-title font-bold text-ink">ملفات المراجعة والامتحانات</h2>
        </div>
        <span className="text-micro text-muted-ink">{ar(EXAM_FILES.length)} ملف PDF</span>
      </div>

      <div className="divide-y divide-hair overflow-hidden rounded-2xl border border-hair bg-card">
        {EXAM_FILES.map((file) => (
          <div key={file.id} className="flex items-center gap-2 px-3 py-2.5">
            <button
              type="button"
              onClick={() => setViewerFile(file)}
              className="tap-44 flex min-w-0 flex-1 items-center gap-2.5 text-right"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
                <FileText className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-body-sm font-semibold leading-snug text-ink">{file.title}</span>
                <span className="mt-0.5 block text-[10px] text-muted-ink tnum">
                  PDF · {formatFileSize(file.sizeBytes)}
                </span>
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewerFile(file)}
                aria-label={`افتح ${file.title}`}
                title="افتح جوه التطبيق"
                className="grid h-8 w-8 place-items-center rounded-lg border border-brand-hair bg-brand-tint text-brand transition-colors"
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleDownload(file)}
                aria-label={`نزّل ${file.title}`}
                title="نزّل على الجهاز"
                className="grid h-8 w-8 place-items-center rounded-lg border border-hair bg-canvas text-ink transition-colors hover:border-brand/40"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {viewerFile && (
        <MaterialViewer
          url={viewerFile.url}
          name={viewerFile.title}
          title={viewerFile.title}
          onClose={() => setViewerFile(null)}
          onDownload={() => void handleDownload(viewerFile)}
        />
      )}

      {toast && (
        <div className="fixed inset-x-3 bottom-24 z-[210] mx-auto max-w-md rounded-xl border border-hair bg-card px-3 py-2 text-center text-[11px] font-semibold text-ink shadow-lg">
          {toast}
        </div>
      )}
    </section>
  );
}
