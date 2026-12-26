import { motion } from 'framer-motion';
import { ArrowUpLeft } from 'lucide-react';
import { enterTransition } from '../../lib/motion';
import { useTheme } from '../../contexts/ThemeContext';

/* ── كارت القناة ──────────────────────────────────────────────────────────
   نفس أسطح الكروت التانية في الصفحة: نفس الحد، نفس نصف القطر، نفس الحشو.
   الصورة دايرة لأنها قناة مش فيديو، والاسم بنفس وزن عنوان الفيديو،
   وعدد الفيديوهات في مكان سطر صاحب الفيديو. */

export interface ChannelCardProps {
  name: string;
  meta: string;
  avatar?: string;
  icon?: React.ReactNode;
  chip?: string;
  description?: string;
  onOpen: () => void;
  index?: number;
  className?: string;
}

export function ChannelCard({
  name,
  meta,
  avatar,
  icon,
  chip,
  description,
  onOpen,
  index = 0,
  className = '',
}: ChannelCardProps) {
  const { animationsEnabled } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={animationsEnabled ? enterTransition(index) : { duration: 0 }}
      className={`group flex min-w-0 flex-col gap-2 overflow-hidden rounded-xl border border-hair bg-card p-3 text-start transition-colors duration-[180ms] ease-[cubic-bezier(.22,1,.36,1)] hover:border-brand/40 active:scale-[0.99] active:duration-[120ms] cursor-pointer ${className}`}
    >
      <div className="flex items-start gap-2.5">
        {avatar ? (
          <img
            src={avatar}
            alt=""
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-full border border-hair object-cover"
          />
        ) : (
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-brand-hair bg-brand-tint text-brand">
            {icon}
          </span>
        )}

        <div className="min-w-0 flex-1">
          {chip && (
            <span className="mb-1 inline-block max-w-full truncate rounded-full bg-brand-tint px-2 py-0.5 text-[10px] font-semibold text-brand">
              {chip}
            </span>
          )}
          <h3 className="line-clamp-2 text-body font-semibold leading-snug text-ink">{name}</h3>
          <span className="mt-0.5 block truncate text-micro text-sub">{meta}</span>
        </div>
      </div>

      {description && (
        <p className="line-clamp-2 text-micro leading-relaxed text-sub">{description}</p>
      )}

      <span className="mt-auto flex items-center gap-1 text-micro font-semibold text-brand">
        افتح القناة
        <ArrowUpLeft className="h-3 w-3" />
      </span>
    </motion.button>
  );
}
