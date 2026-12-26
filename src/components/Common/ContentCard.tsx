import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Copy, Share2, Star, Check, MessageCircle, Send } from 'lucide-react';
import { SiteLogo } from './SiteLogo';
import { openSmartLink } from '../../utils/urlHelper';
import { motion, Variants } from 'framer-motion';
import { enterTransition, hoverTransition } from '../../lib/motion';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/button';
import { useTheme } from '../../contexts/ThemeContext';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver';
import { UniversalViewerModal } from './UniversalViewerModal';

interface ContentCardProps {
  title: string;
  description: string;
  url: string;
  paid?: boolean;
  language?: string;
  category?: string;
  index?: number;
  onOpen?: (url: string, title: string) => void;
}

export function ContentCard({ 
  title, 
  description, 
  url, 
  paid, 
  language,
  index = 0,
  onOpen
}: ContentCardProps) {
  const { t } = useTranslation();
  const { animationsEnabled } = useTheme();
  const { elementRef, isIntersecting } = useIntersectionObserver();
  const [showInternalModal, setShowInternalModal] = useState(false);

  // بيحاول يعرض جوه التطبيق لو الموقع بيسمح، وإلا بيفتحه في تاب جديد
  const handleOpenLink = (e: React.MouseEvent) => {
    e.preventDefault();
    openSmartLink(
      url,
      title,
      onOpen ? (item) => onOpen(item.url, item.title) : () => setShowInternalModal(true)
    );
  };

  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  /* نفس تأكيد زر البرومبت: علامة صح خضرا لمده ثانيتين، وبعدها يرجع لأصله */
  const copyLink = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
    if (!ok) return;
    setCopied(true);
    setShareOpen(false);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const shareText = `${title} — ${description}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`;

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, text: description, url });
      setShareOpen(false);
    } catch (err) {
      console.error('Error sharing: ', err);
    }
  };

  // نفس التوكنز بالظبط: ظهور من التوكنز، وهوف بمقدار واحد بس — من غير
  // سبرينج ولا ظل ولا تكبير، عشان الكارت مايبقاش بيتحرك بلغة تانية.
  const combinedVariants: Variants = {
    hidden: { opacity: 0, y: 6 },
    visible: {
      opacity: 1,
      y: 0,
      transition: animationsEnabled ? enterTransition(index) : { duration: 0 },
    },
    hover: {
      y: -2,
      transition: hoverTransition,
    },
  };

  return (
    <>
      <motion.div
        ref={elementRef as React.RefObject<HTMLDivElement>}
        variants={animationsEnabled ? combinedVariants : undefined}
        initial={animationsEnabled ? "hidden" : "visible"}
        animate={isIntersecting ? "visible" : "hidden"}
        whileHover={animationsEnabled ? "hover" : undefined}
        className="bg-card border border-border rounded-xl p-3.5 sm:p-5 transition-colors duration-200 relative overflow-hidden group hover:border-brand/40"
      >

        {/* Header Section */}
        <div className="flex justify-between items-start gap-2 mb-2">
          <div className="flex min-w-0 items-center gap-2">
            <SiteLogo url={url} name={title} size={32} />
            <motion.h2
              className="min-w-0 text-sm font-bold leading-snug text-ink sm:text-base relative z-10"
              whileHover={animationsEnabled ? { x: 2 } : undefined}
            >
              {title}
            </motion.h2>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {paid !== undefined && (
              <span 
                className={`flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold relative z-10 ${
                  paid
                    ? 'border-amber-500/25 bg-amber-500/10 text-amber-700'
                    : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700'
                }`}
              >
                {paid && <Star className="h-2.5 w-2.5" />}
                {paid ? t('paid') : t('free')}
              </span>
            )}

            {language && (
              <span 
                className="rounded-full border border-hair bg-canvas px-1.5 py-0.5 text-[9px] font-medium text-muted-ink relative z-10"
              >
                {language === 'ar' ? t('arabic') : language === 'en' ? t('english') : t('both')}
              </span>
            )}
          </div>
        </div>
        
        {/* Description Section */}
        <p className="mb-3 line-clamp-2 text-label leading-relaxed text-sub relative z-10">
          {description}
        </p>
        
        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 relative z-10">
          <Button
            size="sm"
            onClick={handleOpenLink}
            className="flex-1 h-9 text-xs font-bold rounded-lg"
          >
            <ExternalLink className="h-3.5 w-3.5 mr-1 rtl:ml-1" />
            زيارة
          </Button>

          {/* نسخ: بيتحول لعلامة صح خضرا لما ينجح، زي زر البرومبت */}
          <button
            type="button"
            onClick={copyLink}
            aria-live="polite"
            className={`tap-44 inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
              copied
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-hair bg-card text-sub hover:border-brand/40 hover:text-ink'
            }`}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? t('copied') : t('copyLink')}
          </button>

          <button
            type="button"
            onClick={() => setShareOpen((v) => !v)}
            aria-expanded={shareOpen}
            className={`tap-44 inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
              shareOpen ? 'border-brand/50 bg-brand-tint text-brand' : 'border-hair bg-card text-sub hover:border-brand/40 hover:text-ink'
            }`}
          >
            <Share2 className="h-3.5 w-3.5" />
            {t('share')}
          </button>
        </div>

        {/* خيارات المشاركة: واتساب وتيليجرام بنفس اللينكات اللي التطبيق بيعتمد عليها، مش شيت النظام */}
        {shareOpen && (
          <div className={`relative z-10 mt-1.5 grid gap-1.5 ${canNativeShare ? 'grid-cols-2' : 'grid-cols-3'}`}>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShareOpen(false)}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-hair bg-card text-[11.5px] font-semibold text-ink transition-colors hover:border-emerald-600/40"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
              {t('whatsapp')}
            </a>
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShareOpen(false)}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-hair bg-card text-[11.5px] font-semibold text-ink transition-colors hover:border-sky-500/40"
            >
              <Send className="h-3.5 w-3.5 text-sky-500" />
              {t('telegram')}
            </a>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-hair bg-card text-[11.5px] font-semibold text-ink transition-colors hover:border-brand/40 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5 text-muted-ink" />
              {t('copyLink')}
            </button>
            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-hair bg-card text-[11.5px] font-semibold text-ink transition-colors hover:border-brand/40 cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5 text-muted-ink" />
                {t('moreOptions')}
              </button>
            )}
          </div>
        )}
      </motion.div>

      {showInternalModal && (
        <UniversalViewerModal
          title={title}
          url={url}
          onClose={() => setShowInternalModal(false)}
        />
      )}
    </>
  );
}