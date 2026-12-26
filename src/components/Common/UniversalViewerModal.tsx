import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, Maximize2, Minimize2, X } from 'lucide-react';
import { isDriveUrl, openInNewTab, processUrlForEmbed } from '../../utils/urlHelper';

interface UniversalViewerModalProps {
  title: string;
  url: string;
  onClose: () => void;
  /**
   * set for videos so the player takes the video's own shape:
   * 'vertical' for a Short (9:16), 'video' for a normal one (16:9).
   * Left out for documents and anything else that should fill the frame.
   */
  aspect?: 'video' | 'vertical';
}

/**
 * الموبايل مش عرض الشاشة بس: تليفون مقلوب (844×390) عرضه كبير وطوله صغير،
 * فلو حكمنا بالعرض بس اللاعب هيبقى 16:9 أطول من الشاشة. بنحكم بالعرض أو الطول.
 */
function useFullBleedPlayer(): boolean {
  const query = '(max-width: 639px), (max-height: 520px)';
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return matches;
}

/**
 * معاينة داخل التطبيق للمواقع اللي بتسمح بالعرض في iframe.
 * المواقع اللي بترفض (زي youtube.com العادي و quizgecko) مبتوصلش هنا خالص —
 * بتفتح في تاب جديد من openSmartLink عشان مفيش شاشة "refused to connect".
 *
 * الفيديو على الموبايل بياخد الشاشة كلها من فوق لتحت، والبار بتاعنا تحت اللاعب.
 * مش بنحطّ أنيميشن transform على أي أب للـiframe: iOS بيفقد الشاشة الكاملة لو
 * حصل كده وهو شغال.
 */
export const UniversalViewerModal: React.FC<UniversalViewerModalProps> = ({ title, url, onClose, aspect }) => {
  const processed = processUrlForEmbed(url);
  const targetUrl = processed.originalUrl || url;
  const vertical = aspect === 'vertical';
  const isVideo = aspect !== undefined;
  const fullBleed = useFullBleedPlayer();

  const frameRef = useRef<HTMLDivElement>(null);
  const [fsSupported, setFsSupported] = useState(false);
  const [isFull, setIsFull] = useState(false);

  useEffect(() => {
    const el = frameRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> }) | null;
    setFsSupported(Boolean(el && (el.requestFullscreen || el.webkitRequestFullscreen)));
    const onChange = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  async function toggleFullscreen() {
    const el = frameRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> }) | null;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    } catch {
      /* المتصفح رفض الشاشة الكاملة — اللاعب بيفضل شغال زي ما هو */
    }
  }

  const player = processed.isEmbeddable && processed.embedUrl ? (
    <iframe
      src={processed.embedUrl}
      className="absolute inset-0 h-full w-full border-0"
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  ) : (
    <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-2 bg-canvas px-6 text-center">
      <p className="text-body font-semibold text-ink">
        {isDriveUrl(targetUrl) ? 'جوجل درايف مش بيسمح بعرض صفحاته جوه التطبيق' : 'الموقع ده مش بيسمح بالعرض جوه التطبيق'}
      </p>
      <p className="text-label text-muted-ink">افتحه في تاب جديد وهتلاقيه شغال عادي.</p>
      <button
        onClick={() => openInNewTab(targetUrl)}
        className="mt-1 flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-label font-semibold text-brand-ink cursor-pointer"
      >
        <ExternalLink className="h-4 w-4" />
        افتح في تاب جديد
      </button>
    </div>
  );

  /* الفيديو على تليفون: اللاعب من أول الشاشة لآخرها، وبار رفيع تحت. */
  if (isVideo && fullBleed) {
    return createPortal(
      <div className="dtu-overlay fixed inset-0 z-[9999] flex flex-col bg-black dir-rtl">
        <div ref={frameRef} className="relative min-h-0 flex-1 bg-black">
          {player}
        </div>
        <div className="flex h-12 shrink-0 items-center gap-2 border-t border-white/10 bg-black px-3">
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white/80 active:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <p className="min-w-0 flex-1 truncate text-label font-semibold text-white/90">{title}</p>
          {fsSupported && (
            <button
              onClick={toggleFullscreen}
              aria-label={isFull ? 'خروج من الشاشة الكاملة' : 'شاشة كاملة'}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white/80 active:bg-white/10 cursor-pointer"
            >
              {isFull ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
            </button>
          )}
          <button
            onClick={() => openInNewTab(targetUrl)}
            aria-label="افتح في تاب جديد"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white/80 active:bg-white/10 cursor-pointer"
          >
            <ExternalLink className="h-5 w-5" />
          </button>
        </div>
      </div>,
      document.body
    );
  }

  /* الفيديو على شاشة كبيرة: بانل زي الأول، بس بحد أقصى لطوله عشان ما يطلعش بره الشاشة. */
  if (isVideo) {
    return createPortal(
      <div className="dtu-overlay fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-3 dir-rtl">
        <div className="flex w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-hair bg-card">
          <div className="flex items-center justify-between gap-2 border-b border-hair px-3 py-2.5">
            <h3 className="min-w-0 truncate text-body font-semibold text-ink">{title}</h3>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                onClick={() => openInNewTab(targetUrl)}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-hair px-2.5 text-micro font-semibold text-brand cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                تاب جديد
              </button>
              <button
                onClick={onClose}
                aria-label="إغلاق"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted-ink hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div
            ref={frameRef}
            className={`relative bg-black ${vertical ? 'mx-auto aspect-[9/16] max-h-[calc(100vh-6rem)] w-auto' : 'aspect-video'}`}
          >
            {player}
          </div>
        </div>
      </div>,
      document.body
    );
  }

  /* المستندات وغيرها: زي ما كانت بالظبط */
  return createPortal(
    <div className="dtu-overlay fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-3 dir-rtl">
      <div className="dtu-panel flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-hair bg-card">
        <div className="flex items-center justify-between gap-2 border-b border-hair px-3 py-2.5">
          <h3 className="min-w-0 truncate text-body font-semibold text-ink">{title}</h3>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              onClick={() => openInNewTab(targetUrl)}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-hair px-2.5 text-micro font-semibold text-brand cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              تاب جديد
            </button>
            <button
              onClick={onClose}
              aria-label="إغلاق"
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-ink hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-black">{player}</div>
      </div>
    </div>,
    document.body
  );
};
