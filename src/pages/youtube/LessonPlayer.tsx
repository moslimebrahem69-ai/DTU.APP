import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, X } from 'lucide-react';

/**
 * مشغّل درس واحد بيعيش طول الوقت اللي الدرس شغال فيه.
 * مش بنعمل iframe جديد كل ما الشيت يتقفل: العنصر بيفضل واحد، وبيغيّر مكانه
 * وحجمه بس (وضع الشيت / الوضع المصغّر)، فالدرس ما بيرجعش من الأول.
 *
 * على يوتيوب مش بنقدر نقرا جوه الفريم (origin مختلف)، فالحالة الوحيدة اللي
 * بنعرفها بتيجي من الـIFrame API: onError 101/150 = صاحب الفيديو قافل التضمين.
 */

let apiPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<void>((resolve) => {
    const w = window as unknown as {
      YT?: { Player?: unknown };
      onYouTubeIframeAPIReady?: () => void;
    };
    if (w.YT && w.YT.Player) {
      resolve();
      return;
    }
    const previous = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(script);
  });
  return apiPromise;
}

export type PlayerMode = 'sheet' | 'docked';

type Props = {
  videoId: string;
  title: string;
  mode: PlayerMode;
  onExpand: () => void;
  onStop: () => void;
};

type Status = 'loading' | 'ready' | 'blocked';

export function LessonPlayer({ videoId, title, mode, onExpand, onStop }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>('loading');
  const docked = mode === 'docked';

  useEffect(() => {
    let dead = false;
    let player: { destroy?: () => void } | null = null;
    setStatus('loading');
    void loadYouTubeApi().then(() => {
      if (dead || !hostRef.current) return;
      const YT = (window as unknown as { YT: { Player: new (el: HTMLElement, opts: unknown) => { destroy?: () => void } } }).YT;
      player = new YT.Player(hostRef.current, {
        videoId,
        playerVars: {
          playsinline: 1,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          fs: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => !dead && setStatus('ready'),
          onError: (event: { data?: number }) => {
            if (dead) return;
            setStatus(event?.data === 101 || event?.data === 150 ? 'blocked' : 'ready');
          },
        },
      });
    });
    return () => {
      dead = true;
      try {
        player?.destroy?.();
      } catch {
        /* اللاعب مش جاهز بعد */
      }
    };
  }, [videoId]);

  /* الشيت على الديسكتوب بانل 560 في وسط الشاشة، فالمشغّل بيقعد على نفس حدوده
     بالظبط: نفس العرض ونفس المسافة من فوق. مفيش حاجة عايمة بره الشيت. */
  const frame = docked
    ? 'fixed z-[70] end-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] w-[168px] overflow-hidden rounded-xl border border-white/25 bg-black shadow-[0_10px_30px_rgba(0,0,0,.35)] md:end-6 md:bottom-6 md:w-[220px]'
    : 'fixed inset-x-0 top-0 z-[70] bg-black md:inset-x-auto md:left-1/2 md:top-6 md:w-[560px] md:-translate-x-1/2 md:rounded-t-2xl';

  return createPortal(
    <div className={`${frame} ${docked ? 'aspect-video' : 'aspect-video'}`} dir="rtl">
      <div className="relative h-full w-full">
        {/* الـAPI بيحوّل الـdiv ده لـiframe */}
        <div ref={hostRef} className="h-full w-full" />

        {status === 'blocked' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black px-3 text-center">
            {!docked && (
              <p className="text-label font-semibold text-white">الفيديو ده مش بيشتغل جوه التطبيق</p>
            )}
            <button
              type="button"
              onClick={() => window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank', 'noopener,noreferrer')}
              className="flex h-9 items-center gap-1.5 rounded-full bg-brand px-3 text-micro font-semibold text-brand-ink cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              افتح على يوتيوب
            </button>
          </div>
        )}

        {/* في الوضع المصغّر: أي لمسة بتفتح الشيت تاني */}
        {docked && (
          <button
            type="button"
            onClick={onExpand}
            aria-label={`كمّل ${title}`}
            className="absolute inset-0 cursor-pointer bg-transparent"
          />
        )}

        <button
          type="button"
          onClick={onStop}
          aria-label="اقفل الفيديو"
          className={`absolute top-1.5 z-10 grid place-items-center rounded-full bg-black/70 text-white cursor-pointer ${
            docked ? 'end-1.5 h-6 w-6' : 'end-2 h-8 w-8'
          }`}
        >
          <X className={docked ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        </button>
      </div>
    </div>,
    document.body
  );
}
