import React from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, X } from 'lucide-react';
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
 * معاينة داخل التطبيق للمواقع اللي بتسمح بالعرض في iframe.
 * المواقع اللي بترفض (زي youtube.com العادي و quizgecko) مبتوصلش هنا خالص —
 * بتفتح في تاب جديد من openSmartLink عشان مفيش شاشة "refused to connect".
 */
export const UniversalViewerModal: React.FC<UniversalViewerModalProps> = ({ title, url, onClose, aspect }) => {
  const processed = processUrlForEmbed(url);
  const targetUrl = processed.originalUrl || url;
  const vertical = aspect === 'vertical';
  const isVideo = aspect !== undefined;

  return createPortal(
    <div className="dtu-overlay fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-3 dir-rtl">
      <div
        className={`dtu-panel flex w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-hair bg-card ${
          isVideo ? '' : 'h-[88vh]'
        }`}
        style={vertical ? { maxWidth: 'min(100%, calc(78vh * 9 / 16))' } : undefined}
      >
        {/* Header */}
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

        {/* Viewport */}
        <div
          className={`relative bg-black ${isVideo ? (vertical ? 'aspect-[9/16]' : 'aspect-video') : 'flex-1'}`}
        >
          {processed.isEmbeddable && processed.embedUrl ? (
            <iframe
              src={processed.embedUrl}
              className="h-full w-full border-0"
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
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
