import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { hankashVoiceOn, speakHankash, stopHankashSpeech } from '../../lib/hankashSpeak';
import { HinkishLookLayer } from '../Common/HinkishLook';
import { LinkText } from '../Common/ChatMarkdown';
import { useLook } from '../../lib/rewards';

/* بابل حنكش الموحّد: صورة + عنوان + كلام + زرار اختياري.
   مش مودال: ثابت فوق الشريط السفلي، والصفحة شغالة وراه عادي. */

/* عدد البابلات المفتوحة: الزر العائم بيختفي وهو مفتوح */
let bubbleCount = 0;

interface HankashBubbleProps {
  title: string;
  lines: string[];
  shown: boolean;
  onClose?: () => void;
  action?: { label: string; onClick: () => void };
  footer?: ReactNode;
}

export function HankashBubble({ title, lines, shown, onClose, action, footer }: HankashBubbleProps) {
  const look = useLook();
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const spokenKey = useRef('');

  /* كل ما البابل يظهر أو كلامه يتغيّر: حنكش بينطقه بصوت عالي.
     لو مفيش صوت عربي على الجهاز، بنقولهاله مكتوبة بدل ما نسكت. */
  useEffect(() => {
    if (!shown) {
      stopHankashSpeech();
      return;
    }
    const key = lines.join(' | ');
    if (!key || spokenKey.current === key) return;
    spokenKey.current = key;
    if (!hankashVoiceOn()) return;
    void speakHankash(key).then((result) => {
      setVoiceNote(result === 'spoken' ? null : 'الصوت مش شغال على الجهاز ده — الكلام مكتوب قدامك.');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, lines.join('|')]);

  useEffect(() => () => stopHankashSpeech(), []);

  /* البابل بيعلّم الصفحة إنه مفتوح، فالزر العائم بتاع حنكش بيسيب مكانه
     بهدوء بدل ما يتركب فوقه. العدّاد لأن أكتر من بابل ممكن يتواجد. */
  useEffect(() => {
    if (!shown) return;
    bubbleCount += 1;
    document.body.classList.add('hankash-bubble-open');
    return () => {
      bubbleCount -= 1;
      if (bubbleCount <= 0) {
        bubbleCount = 0;
        document.body.classList.remove('hankash-bubble-open');
      }
    };
  }, [shown]);

  return (
    <div
      dir="rtl"
      className={`pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 px-3 transition-all duration-300 ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      }`}
      aria-live="polite"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-2xl border border-hair bg-card p-3 shadow-lg">
        <div className="flex items-start gap-2.5">
          <span className="relative mt-0.5 inline-block h-8 w-8 shrink-0 overflow-hidden rounded-full border border-hair bg-background">
            <img src="/hinkish/avatar.webp" alt="" className="h-full w-full object-contain" />
            <HinkishLookLayer look={look} frame="head" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-body-sm font-bold leading-tight text-ink">حنكش</span>
              <span className="rounded-md bg-brand-tint px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                {title}
              </span>
            </div>
            <div className="mt-1 space-y-1">
              {lines.map((line, index) => (
                <p key={index} className="text-micro leading-relaxed text-sub">
                  <LinkText text={line} />
                </p>
              ))}
            </div>
            {voiceNote && <p className="mt-1 text-[10px] leading-relaxed text-muted-ink">{voiceNote}</p>}
            {(action || footer) && (
              <div className="mt-2 flex items-center gap-1.5">
                {action && (
                  <button
                    type="button"
                    onClick={action.onClick}
                    className="h-8 rounded-lg bg-brand px-3 text-micro font-semibold text-brand-ink cursor-pointer"
                  >
                    {action.label}
                  </button>
                )}
                {footer}
              </div>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="اقفل كلام حنكش"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-hair text-muted-ink cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
