import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FileText, GraduationCap, PlayCircle, Users } from 'lucide-react';
import { ETH_COURSES, findEthCourse } from '../../data/ethz';

const n = (v: number) => v.toLocaleString('ar-EG');

/** جمع عربي بسيط: ٣–١٠ جمع، وغيره مفرد. */
const count = (v: number, singular: string, plural: string) =>
  `${v.toLocaleString('ar-EG')} ${v >= 3 && v <= 10 ? plural : singular}`;

const KIND_LABEL: Record<string, string> = {
  slides: 'سلايدات',
  exercise: 'تمارين',
  solution: 'حلول',
  code: 'كود',
  paper: 'أوراق',
  notes: 'مادة',
  video: 'تسجيل',
};

/** كورس من قسم ETH: الجلسات بالترتيب، وكل جلسة بمادتها. */
export function EthzCoursePage() {
  const { slug } = useParams<{ slug: string }>();
  const course = findEthCourse(slug);
  const others = ETH_COURSES.filter((c) => c.slug !== slug);

  if (!course) {
    return (
      <div className="mx-auto w-full max-w-[720px] py-12 text-center" dir="rtl">
        <p className="text-body-sm font-semibold text-sub">الكورس ده مش موجود.</p>
        <Link to="/platforms" className="mt-3 inline-block text-micro font-bold text-brand">
          رجوع للمنصات
        </Link>
      </div>
    );
  }

  const sessions = course.sessions ?? [];
  const recorded = sessions.filter((s) => s.video).length;
  const materialCount = sessions.reduce((sum, s) => sum + s.materials.length, 0);
  const papers = course.papers ?? [];

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-3 pb-10" dir="rtl">
      <Link
        to="/platforms"
        className="inline-flex items-center gap-1 text-micro font-semibold text-sub hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
        المنصات
      </Link>

      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair bg-brand-tint px-4 py-4">
          <p className="text-micro font-semibold text-brand">
            {course.kind === 'seminar' ? 'سيمينار · ETH Zürich' : 'كورس · ETH Zürich'}
          </p>
          <h1 dir="ltr" className="mt-1 text-right text-[21px] font-black leading-tight text-ink">
            {course.title}
          </h1>
          <p className="mt-0.5 text-body-sm font-semibold text-sub">{course.titleAr}</p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-body-sm leading-relaxed text-sub">{course.blurb}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-micro font-semibold text-muted-ink">
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5" /> {course.lecturer}
            </span>
            {sessions.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" /> {count(sessions.length, 'جلسة', 'جلسات')}
              </span>
            )}
            {recorded > 0 && (
              <span className="inline-flex items-center gap-1">
                <PlayCircle className="h-3.5 w-3.5" /> {count(recorded, 'مسجّلة', 'مسجّلة')}
              </span>
            )}
            {papers.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> {count(papers.length, 'ورقة', 'أوراق')}
              </span>
            )}
          </div>
        </div>
      </section>

      {sessions.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-hair bg-card">
          <div className="flex items-center justify-between border-b border-hair px-3.5 py-2.5">
            <h2 className="text-label font-semibold text-ink">
              {course.kind === 'seminar' ? 'الجلسات بالترتيب' : 'المحاضرات بالترتيب'}
            </h2>
            <span className="text-micro text-muted-ink">{count(materialCount, 'مادة', 'مواد')}</span>
          </div>
          <div className="divide-y divide-hair">
            {sessions.map((session) => {
              const kinds = Array.from(new Set(session.materials.map((m) => m.kind)));
              return (
                <Link
                  key={session.n}
                  to={`/course/ethz/${course.slug}/${session.n}`}
                  className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-tint text-micro font-black tabular-nums text-brand">
                    {n(session.n)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-sm font-bold text-ink">
                      {session.titleAr || session.title}
                    </span>
                    {session.titleAr && (
                      <span
                        dir="ltr"
                        className="mt-0.5 block truncate text-right text-micro font-semibold text-muted-ink"
                      >
                        {session.title}
                      </span>
                    )}
                    <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-semibold text-muted-ink">
                      {session.video && (
                        <span className="inline-flex items-center gap-0.5 text-brand">
                          <PlayCircle className="h-3 w-3" /> تسجيل
                        </span>
                      )}
                      {kinds
                        .filter((k) => k !== 'video')
                        .map((k) => (
                          <span key={k}>{KIND_LABEL[k] ?? k}</span>
                        ))}
                    </span>
                  </span>
                  <ArrowLeft className="h-4 w-4 shrink-0 text-muted-ink" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {papers.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-hair bg-card">
          <div className="border-b border-hair px-3.5 py-2.5">
            <h2 className="text-label font-semibold text-ink">الأوراق</h2>
            <p className="mt-0.5 text-micro text-muted-ink">ورقة كل جلسة، كلها مفتوحة.</p>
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

      {others.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-hair bg-card">
          <div className="border-b border-hair px-3.5 py-2.5">
            <h2 className="text-label font-semibold text-ink">كورسات تانية من نفس المجموعة</h2>
          </div>
          <div className="divide-y divide-hair">
            {others.map((other) => (
              <Link
                key={other.slug}
                to={`/course/ethz/${other.slug}`}
                className="flex items-center gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
              >
                <span dir="ltr" className="min-w-0 flex-1 truncate text-right text-body-sm font-semibold text-ink">
                  {other.title}
                </span>
                <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-muted-ink" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
