import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, FileText, Play, PlayCircle, Users } from 'lucide-react';
import { ROBOT_LEARNING, findLecture } from '../../data/robotLearning';

const n = (v: number) => v.toLocaleString('ar-EG');

/** محاضرة واحدة: الفيديو شغال في الصفحة، والسلايدات والأوراق والضيف جانبها. */
export function LecturePage() {
  const { n: raw } = useParams<{ n: string }>();
  const lecture = findLecture(Number(raw));
  const [activeVideo, setActiveVideo] = useState<string | null>(lecture?.videoId ?? null);
  /* الفيديو مش بيتحمّل غير لما الطالب يدوس: الصفحة تفتح خفيفة، والصورة
     بتتكسر في الصفحة نفسها بدل ما تفتح تاب بره. */
  const [playing, setPlaying] = useState(false);

  if (!lecture) {
    return (
      <div className="mx-auto w-full max-w-[720px] py-12 text-center" dir="rtl">
        <p className="text-body-sm font-semibold text-sub">المحاضرة دي مش موجودة.</p>
        <Link to="/course/robot-learning" className="mt-3 inline-block text-micro font-bold text-brand">
          رجوع للكورس
        </Link>
      </div>
    );
  }

  const total = ROBOT_LEARNING.lectures.length;
  const prev = lecture.n > 1 ? lecture.n - 1 : null;
  const next = lecture.n < total ? lecture.n + 1 : null;
  const playingGuest = Boolean(activeVideo && activeVideo !== lecture.videoId);

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-3 pb-10" dir="rtl">
      <Link
        to="/course/robot-learning"
        className="inline-flex items-center gap-1 text-micro font-semibold text-sub hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
        Robot Learning
      </Link>

      <section className="rounded-2xl border border-hair bg-card px-4 py-3.5">
        <p className="text-micro font-semibold text-brand">
          المحاضرة {n(lecture.n)} من {n(total)} · أسبوع {n(lecture.n)}
        </p>
        <h1 dir="ltr" className="mt-1 text-right text-[19px] font-black leading-snug text-ink">
          {lecture.title}
        </h1>
        <p className="mt-0.5 text-body-sm font-semibold text-sub">{lecture.titleAr}</p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-hair bg-card">
        {activeVideo && !playing ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label="شغّل الفيديو"
            className="group relative block aspect-video w-full overflow-hidden bg-ink/90"
          >
            <img
              src={`https://i.ytimg.com/vi/${activeVideo}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 grid place-items-center bg-ink/25 transition-colors group-hover:bg-ink/15">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-brand text-brand-ink shadow-lg ring-2 ring-white/70">
                <Play className="ms-0.5 h-6 w-6 fill-current" />
              </span>
            </span>
          </button>
        ) : activeVideo ? (
          <iframe
            key={activeVideo}
            src={`https://www.youtube-nocookie.com/embed/${activeVideo}?rel=0&modestbranding=1&autoplay=1`}
            title={lecture.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="block aspect-video w-full border-0"
          />
        ) : (
          <div className="grid h-40 place-items-center text-micro font-semibold text-muted-ink">
            مفيش فيديو للمحاضرة دي.
          </div>
        )}
        <div className="flex flex-wrap items-center gap-1.5 px-3 py-2.5">
          <span className="text-micro font-semibold text-sub">
            {playingGuest ? `جلسة ${lecture.guest?.name ?? 'الضيف'}` : 'المحاضرة'}
          </span>
          <span className="flex-1" />
          {playingGuest && lecture.videoId && (
            <button
              type="button"
              onClick={() => {
                setActiveVideo(lecture.videoId);
                setPlaying(true);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-hair px-2.5 text-micro font-semibold text-sub hover:text-ink"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              المحاضرة
            </button>
          )}
          {lecture.slides && (
            <a
              href={lecture.slides}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-micro font-semibold text-brand-ink"
            >
              <FileText className="h-3.5 w-3.5" />
              السلايدات
            </a>
          )}
        </div>
      </section>

      {lecture.guest && (
        <section className="flex items-center gap-3 rounded-2xl border border-hair bg-card px-3.5 py-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
            <Users className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p dir="ltr" className="truncate text-right text-body-sm font-bold text-ink">
              {lecture.guest.name}
            </p>
            <p dir="ltr" className="truncate text-right text-micro text-muted-ink">
              {lecture.guest.role}
            </p>
          </div>
          {lecture.guest.videoId && (
            <button
              type="button"
              onClick={() => {
                setActiveVideo(lecture.guest?.videoId ?? null);
                setPlaying(true);
              }}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-hair px-2.5 text-micro font-semibold text-sub hover:text-ink"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              شاهد
            </button>
          )}
        </section>
      )}

      {lecture.papers.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-hair bg-card">
          <div className="border-b border-hair px-3.5 py-2.5">
            <h2 className="text-label font-semibold text-ink">الأوراق</h2>
            <p className="mt-0.5 text-micro text-muted-ink">الورق اللي بيتناقش مع المحاضرة دي.</p>
          </div>
          <div className="divide-y divide-hair">
            {lecture.papers.map((paper) => (
              <a
                key={paper.url}
                href={paper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 px-3.5 py-2.5 transition-colors hover:bg-brand-tint/40"
              >
                <span dir="ltr" className="min-w-0 flex-1 text-right text-body-sm leading-relaxed text-ink">
                  {paper.title}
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
            to={`/course/robot-learning/${prev}`}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-xl border border-hair bg-card text-micro font-semibold text-sub hover:text-ink"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            المحاضرة {n(prev)}
          </Link>
        )}
        {next && (
          <Link
            to={`/course/robot-learning/${next}`}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-xl bg-brand text-micro font-semibold text-brand-ink"
          >
            المحاضرة {n(next)}
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
