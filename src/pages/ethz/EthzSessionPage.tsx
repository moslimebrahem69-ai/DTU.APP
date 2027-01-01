import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, FileText, Play } from 'lucide-react';
import { findEthCourse, findEthSession } from '../../data/ethz';

const n = (v: number) => v.toLocaleString('ar-EG');

const KIND_LABEL: Record<string, string> = {
  slides: 'سلايدات',
  exercise: 'تمارين',
  solution: 'حلول',
  code: 'كود',
  paper: 'ورقة',
  notes: 'مادة',
};

/** جلسة واحدة من كورس ETH: التسجيل شغال في الصفحة، ومادتها جانبها. */
export function EthzSessionPage() {
  const { slug, n: raw } = useParams<{ slug: string; n: string }>();
  const course = findEthCourse(slug);
  const session = course ? findEthSession(course, Number(raw)) : undefined;
  const [playing, setPlaying] = useState(false);

  if (!course || !session) {
    return (
      <div className="mx-auto w-full max-w-[720px] py-12 text-center" dir="rtl">
        <p className="text-body-sm font-semibold text-sub">الجلسة دي مش موجودة.</p>
        <Link to="/platforms" className="mt-3 inline-block text-micro font-bold text-brand">
          رجوع للمنصات
        </Link>
      </div>
    );
  }

  const total = course.sessions.length;
  const index = course.sessions.findIndex((s) => s.n === session.n);
  const prev = index > 0 ? course.sessions[index - 1] : null;
  const next = index >= 0 && index < total - 1 ? course.sessions[index + 1] : null;
  const papers = session.materials.filter((m) => m.kind === 'paper');
  const rest = session.materials.filter((m) => m.kind !== 'paper' && m.kind !== 'video');

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-3 pb-10" dir="rtl">
      <Link
        to={`/course/ethz/${course.slug}`}
        className="inline-flex items-center gap-1 text-micro font-semibold text-sub hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
        <span dir="ltr">{course.title}</span>
      </Link>

      <section className="rounded-2xl border border-hair bg-card px-4 py-3.5">
        <p className="text-micro font-semibold text-brand">
          {course.kind === 'seminar' ? 'الجلسة' : 'المحاضرة'} {n(session.n)} من {n(total)}
        </p>
        <h1 dir="ltr" className="mt-1 text-right text-[19px] font-black leading-snug text-ink">
          {session.title}
        </h1>
        {session.titleAr && (
          <p className="mt-0.5 text-body-sm font-semibold text-sub">{session.titleAr}</p>
        )}
      </section>

      {session.video && (
        <section className="overflow-hidden rounded-2xl border border-hair bg-card">
          {!playing ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="relative block aspect-video w-full overflow-hidden bg-[#0f1b2d]"
              aria-label="شغّل التسجيل"
            >
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-[#0f1b2d] shadow-lg ring-2 ring-white/40">
                  <Play className="ms-0.5 h-6 w-6 fill-current" />
                </span>
              </span>
              <span className="absolute inset-x-0 bottom-0 px-3 pb-2 text-start text-[10px] font-semibold text-white/70">
                تسجيل المحاضرة
              </span>
            </button>
          ) : (
            <video
              controls
              autoPlay
              playsInline
              preload="metadata"
              src={session.video}
              className="block aspect-video w-full bg-black"
            />
          )}
        </section>
      )}

      {rest.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-hair bg-card">
          <div className="border-b border-hair px-3.5 py-2.5">
            <h2 className="text-label font-semibold text-ink">مادة الجلسة</h2>
          </div>
          <div className="divide-y divide-hair">
            {rest.map((material) => (
              <a
                key={material.url}
                href={material.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-muted-ink" />
                <span dir="ltr" className="min-w-0 flex-1 truncate text-right text-body-sm font-semibold text-ink">
                  {material.label}
                </span>
                <span className="shrink-0 rounded-md bg-canvas px-1.5 py-0.5 text-[9px] font-semibold text-muted-ink">
                  {KIND_LABEL[material.kind] ?? material.kind}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 text-muted-ink" />
              </a>
            ))}
          </div>
        </section>
      )}

      {papers.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-hair bg-card">
          <div className="border-b border-hair px-3.5 py-2.5">
            <h2 className="text-label font-semibold text-ink">الأوراق</h2>
            <p className="mt-0.5 text-micro text-muted-ink">الورق اللي بيتناقش في الجلسة دي.</p>
          </div>
          <div className="divide-y divide-hair">
            {papers.map((paper) => (
              <a
                key={paper.url}
                href={paper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
              >
                <span dir="ltr" className="min-w-0 flex-1 text-right text-body-sm leading-relaxed text-ink">
                  {paper.label}
                </span>
                <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-ink" />
              </a>
            ))}
          </div>
        </section>
      )}

      <div className="flex items-center gap-2">
        {prev && (
          <Link
            to={`/course/ethz/${course.slug}/${prev.n}`}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-xl border border-hair bg-card text-micro font-semibold text-sub hover:text-ink"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            {n(prev.n)}
          </Link>
        )}
        {next && (
          <Link
            to={`/course/ethz/${course.slug}/${next.n}`}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-brand text-micro font-semibold text-brand-ink"
          >
            {n(next.n)}
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
