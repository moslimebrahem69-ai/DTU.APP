import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, ExternalLink, Loader2 } from 'lucide-react';
import { HtmlExamPlayer } from '../../components/Exams/HtmlExamPlayer';
import { fetchDynamicExam, trackExamOpen, type DynamicExamRow } from '../../lib/dynamicExams';

/* ── اختبار من لوحة الإدارة ─────────────────────────────────────────────
   نفس الاختبار اللي اتزرع من اللوحة: HTML مضمّن بيتعرض في نفس لاعب
   الاختبارات المضمّنة، واللينك بيتفتح في تاب جديد. المحتوى ما اتغيرش — اللي
   اتغير إن الطالب بقى يوصله من تحت مادته وترمه. */
export function DynamicExamPage() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const [row, setRow] = useState<DynamicExamRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void fetchDynamicExam(examId ?? '').then((data) => {
      if (!alive) return;
      setRow(data);
      setLoading(false);
      if (data) trackExamOpen(data.id);
    });
    return () => {
      alive = false;
    };
  }, [examId]);

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
      </div>
    );
  }

  if (!row) {
    return (
      <div className="mx-auto w-full max-w-[560px] py-10 text-center" dir="rtl">
        <p className="text-label text-muted-ink">الاختبار ده مش موجود.</p>
        <button
          type="button"
          onClick={() => navigate('/exams')}
          className="mt-3 h-10 cursor-pointer rounded-xl bg-brand px-4 text-label font-bold text-brand-ink"
        >
          رجع للاختبارات
        </button>
      </div>
    );
  }

  if (row.source_type === 'link' && row.exam_url) {
    return (
      <div className="mx-auto w-full max-w-[560px] py-8" dir="rtl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-3 flex items-center gap-1.5 text-micro font-semibold text-muted-ink cursor-pointer"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          رجوع
        </button>
        <div className="rounded-2xl border border-hair bg-card px-4 py-6 text-center">
          <p className="text-body font-semibold text-ink">{row.title}</p>
          {row.description && <p className="mt-1 text-micro text-muted-ink">{row.description}</p>}
          <a
            href={row.exam_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-label font-bold text-brand-ink"
          >
            <ExternalLink className="h-4 w-4" />
            افتح الاختبار
          </a>
        </div>
      </div>
    );
  }

  return (
    <HtmlExamPlayer
      title={row.title}
      subtitle={row.description}
      html={row.html_code ?? ''}
      onClose={() => navigate(-1)}
    />
  );
}
