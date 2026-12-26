import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, Play, X } from 'lucide-react';
import { MOTION, EASE_OUT, EASE_IN } from '../../lib/motion';
import { openInNewTab } from '../../utils/urlHelper';
import { CourseMark } from './CourseMark';
import { loadLessons, type Lesson } from './courseLessons';

const nf = new Intl.NumberFormat('ar-EG');

export type SheetCourse = {
  id: string;
  title: string;
  channel: string;
  dept: string;
  subject: string;
  videos: number;
  url: string;
};

type Props = {
  course: SheetCourse | null;
  channelName?: string;
  avatar?: string;
  done: number[];
  onToggle: (index: number) => void;
  onReset: () => void;
  onClose: () => void;
  /** الدرس الشغال دلوقتي — بيتعلّم في القايمة، والمشغّل نفسه بره الشيت. */
  playingId?: string | null;
  onPlay?: (lesson: Lesson, index: number) => void;
};

/* ── شيت الكورس ────────────────────────────────────────────────────────────
   لما الطالب يفتح كورس، دروسه بتبقى قائمة بيتعلّم عليها واحد واحد، وفوقها
   هو واصل لفين. نفس أرقام الحركة بتاعت الشيتات التانية، ومفيش أي زينة
   حوالين المحتوى: عناوين على الكانفس، وفواصل hairline بس. */
export function CourseSheet({ course, channelName, avatar, done, onToggle, onReset, onClose, playingId, onPlay }: Props) {
  const [lessons, setLessons] = useState<Record<string, Lesson[]> | null>(null);

  useEffect(() => {
    if (!course || lessons) return;
    let alive = true;
    void loadLessons().then((all) => {
      if (alive) setLessons(all);
    });
    return () => {
      alive = false;
    };
  }, [course, lessons]);

  useEffect(() => {
    if (!course) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [course, onClose]);

  const list = useMemo(() => (course && lessons ? lessons[course.id] ?? [] : []), [course, lessons]);
  const total = list.length;
  const finished = done.filter((index) => index < total).length;
  const percent = total ? Math.round((finished / total) * 100) : 0;
  const doneSet = useMemo(() => new Set(done), [done]);

  return createPortal(
    <AnimatePresence>
      {course && (
        <>
          <motion.div
            key="course-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: MOTION.exit, ease: EASE_IN } }}
            transition={{ duration: MOTION.hover, ease: EASE_OUT }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/45"
          />
          <motion.div
            key="course-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={course.title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%', transition: { duration: MOTION.exit, ease: EASE_IN } }}
            transition={{ duration: MOTION.sheet, ease: EASE_OUT }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 700) onClose();
            }}
            className={`fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-2xl border-t border-hair bg-card pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:inset-x-auto md:left-1/2 md:-ml-[280px] md:w-[560px] md:rounded-2xl md:border ${
              playingId
                ? 'top-0 max-h-none pt-[56.25vw] md:top-6 md:bottom-6 md:pt-[315px]'
                : 'max-h-[88vh] md:top-auto md:bottom-6'
            }`}
          >
            <div className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-hair md:hidden" aria-hidden="true" />

            <header className="flex items-start gap-3 px-4 pt-3">
              <CourseMark avatar={avatar} subject={course.subject} dept={course.dept} priority />
              <div className="min-w-0 flex-1">
                <h2 className="line-clamp-2 text-title font-bold leading-snug text-ink" dir="auto">
                  {course.title}
                </h2>
                <p className="mt-1 truncate text-micro text-sub" dir="auto">
                  {channelName ?? course.channel}
                  <span className="text-muted-ink"> · {course.subject}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="اقفل"
                className="tap-44 grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-ink transition-colors duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] hover:bg-canvas hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="px-4 pt-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-micro text-muted-ink">
                  {total ? `${nf.format(finished)} من ${nf.format(total)} درس` : 'الدروس لسه بتتحمّل'}
                </span>
                <span className="text-micro font-semibold tabular-nums text-brand">{`${nf.format(percent)}٪`}</span>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-track">
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-[240ms] ease-[cubic-bezier(.22,1,.36,1)]"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>

            <div className="mt-2 min-h-0 flex-1 overflow-y-auto px-2">
              {lessons === null ? (
                <p className="px-2 py-6 text-center text-label text-muted-ink">بنجهّز الدروس…</p>
              ) : total === 0 ? (
                <p className="px-2 py-6 text-center text-label text-muted-ink">
                  قائمة دروس الكورس ده مش متاحة دلوقتي. تقدر تفتحه على يوتيوب وتتابع منه.
                </p>
              ) : (
                <ul>
                  {list.map((lesson, index) => {
                    const isDone = doneSet.has(index);
                    const isPlaying = playingId === lesson.id;
                    return (
                      <li
                        key={lesson.id}
                        className={`flex items-start gap-1.5 border-b border-hair last:border-b-0 ${
                          isPlaying ? 'bg-brand-tint/60' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggle(index)}
                          aria-pressed={isDone}
                          aria-label={isDone ? 'شيل علامة الإنجاز' : 'علّم الدرس كمكتمل'}
                          className="grid h-11 w-9 shrink-0 place-items-center cursor-pointer"
                        >
                          <span
                            className={`grid h-[18px] w-[18px] place-items-center rounded-[6px] border transition-colors duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] ${
                              isDone ? 'border-brand bg-brand text-brand-ink' : 'border-hair bg-card'
                            }`}
                          >
                            {isDone && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPlay?.(lesson, index)}
                          className="flex min-w-0 flex-1 items-start gap-2 py-2.5 pe-2 text-start transition-colors duration-[120ms] ease-[cubic-bezier(.22,1,.36,1)] cursor-pointer"
                        >
                          <span
                            dir="auto"
                            className={`min-w-0 flex-1 text-body-sm leading-snug ${
                              isPlaying ? 'font-semibold text-ink' : isDone ? 'text-muted-ink line-through' : 'text-ink'
                            }`}
                          >
                            {lesson.title}
                          </span>
                          <Play
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              isPlaying ? 'fill-brand text-brand' : 'text-muted-ink'
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <footer className="mt-2 flex items-center gap-2 border-t border-hair px-4 pt-3">
              <button
                type="button"
                onClick={() => openInNewTab(course.url)}
                className="flex h-10 flex-1 items-center justify-center gap-1 text-micro font-semibold text-sub transition-colors duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] hover:text-ink cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                افتح الكورس على يوتيوب
              </button>
              {finished > 0 && (
                <button
                  type="button"
                  onClick={onReset}
                  className="h-10 shrink-0 rounded-full border border-hair px-3 text-micro font-semibold text-sub transition-colors duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] hover:text-ink cursor-pointer"
                >
                  ابدأ من جديد
                </button>
              )}
            </footer>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
