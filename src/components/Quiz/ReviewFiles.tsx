import { Link } from 'react-router-dom';
import { ArrowLeft, FolderDown } from 'lucide-react';
import { COURSE_FILES } from '../../data/courseFiles';

const ar = (n: number) => n.toLocaleString('ar-EG');

/* ملفات المراجعة والامتحانات ليها مكان واحد بس: قسم الملفات، وهناك بوصف
   كامل لكل ملف وبتتفتح جوه التطبيق. قبل كده كانت القايمة نفسها متكررة هنا
   وفي قسم الملفات، فالكارت ده بقى مدخل واحد بيوديك على القايمة الأصلية. */
export function ReviewFiles() {
  return (
    <section className="mb-4">
      <Link
        to="/files"
        className="tap-44 flex items-center gap-2.5 rounded-2xl border border-hair bg-card px-3 py-3 transition-colors hover:border-brand/40"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
          <FolderDown className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-sm font-bold text-ink">ملفات المراجعة والامتحانات</span>
          <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">
            {ar(COURSE_FILES.length)} ملف PDF — بتتفتح جوه التطبيق من قسم الملفات
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-brand-hair bg-brand-tint px-2.5 py-1.5 text-micro font-semibold text-brand">
          افتح
          <ArrowLeft className="h-3 w-3" />
        </span>
      </Link>
    </section>
  );
}
