import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, FolderOpen, Info } from 'lucide-react';

/* ── قسم الملفات ───────────────────────────────────────────────────────────
   الملفات اللي كانت هنا كانت أوراق امتحانات ومراجعة، ومش ملفات كورسات،
   فاتنقلت لقسم الاختبارات (ملفات المراجعة والامتحانات) ومبقتش متكررة هنا.
   الصفحة فاضية لحد ما يبقى فيه ملفات كورسات حقيقية. */

export function FilesPage() {
  return (
    <div className="mx-auto w-full max-w-[760px] pb-10" dir="rtl">
      <header className="mb-3">
        <div className="mb-1 flex items-center gap-1.5 text-micro font-semibold text-brand">
          <FolderOpen className="h-3 w-3" />
          <span>ملفات الكورسات</span>
        </div>
        <h1 className="text-head font-bold leading-tight text-ink">الملفات</h1>
        <p className="mt-1 text-label leading-relaxed text-muted-ink">
          هنا ملفات الكورسات: سلايدات وملازم وملفات المحاضرات.
        </p>
      </header>

      <div className="rounded-2xl border border-hair bg-card px-4 py-8 text-center">
        <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-xl bg-brand-tint text-brand">
          <FileText className="h-5 w-5" />
        </span>
        <p className="text-body-sm font-semibold text-ink">مفيش ملفات كورسات لسه.</p>
        <p className="mt-1 text-micro leading-relaxed text-muted-ink">
          امتحانات وورق المراجعة مكانها قسم الاختبارات.
        </p>
        <Link
          to="/exams"
          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3 text-micro font-semibold text-brand-ink"
        >
          روح للاختبارات
          <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
      </div>

      <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-hair bg-canvas px-3 py-2 text-micro leading-relaxed text-muted-ink">
        <Info className="mt-0.5 h-3 w-3 shrink-0" />
        ملفات الامتحانات بتتفتح جوه التطبيق من قسم الاختبارات، والتنزيل اختياري.
      </p>
    </div>
  );
}
