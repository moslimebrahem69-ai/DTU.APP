import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Copy, Share2, Star, Check, Mail } from 'lucide-react';
import { WhatsAppMark, FacebookMark, TelegramMark, XMark, LinkedInMark, RedditMark } from './BrandIcons';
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

  /* نفس المحتوى في كل قناة: اسم الأداة ووصفها ولينك الأداة نفسه */
  const shareText = `${title} — ${description}`;
  const shareBody = `${shareText}\n${url}`;
  const encText = encodeURIComponent(shareText);
  const encUrl = encodeURIComponent(url);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareBody)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
  const telegramHref = `https://t.me/share/url?url=${encUrl}&text=${encText}`;
  const xHref = `https://twitter.com/intent/tweet?url=${encUrl}&text=${encText}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`;
  const redditHref = `https://www.reddit.com/submit?url=${encUrl}&title=${encodeURIComponent(title)}`;
  const mailHref = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareBody)}`;
  const shareBtn =
    'inline-flex h-9 items-center justify-center rounded-lg border border-hair bg-card transition-colors hover:border-brand/40 hover:bg-canvas cursor-pointer';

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
        
        {/* الأزرار رموز بس، من غير كلام جنبها، وكل واحد ليه aria-label */}
        <div className="flex items-center gap-1.5 relative z-10">
          <Button
            size="sm"
            onClick={handleOpenLink}
            aria-label={t('visit')}
            title={t('visit')}
            className="h-9 w-9 shrink-0 rounded-lg p-0"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>

          {/* نسخ: بيتحول لعلامة صح خضرا لما ينجح، زي زر البرومبت */}
          <button
            type="button"
            onClick={copyLink}
            aria-label={copied ? t('copied') : t('copyLink')}
            title={copied ? t('copied') : t('copyLink')}
            className={`tap-44 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              copied
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-hair bg-card text-sub hover:border-brand/40 hover:text-ink'
            }`}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShareOpen((v) => !v)}
            aria-expanded={shareOpen}
            aria-label={t('share')}
            title={t('share')}
            className={`tap-44 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              shareOpen ? 'border-brand/50 bg-brand-tint text-brand' : 'border-hair bg-card text-sub hover:border-brand/40 hover:text-ink'
            }`}
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        {/* قنوات المشاركة: لينكات حقيقية لكل قناة، شبكة 4 في السطر عشان مايبقاش حيطة أيقونات على الموبايل */}
        {shareOpen && (
          <div className="relative z-10 mt-1.5 grid grid-cols-4 gap-1.5">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label={t('whatsapp')} title={t('whatsapp')} onClick={() => setShareOpen(false)} className={shareBtn}>
              <WhatsAppMark className="h-4 w-4 text-[#25D366]" />
            </a>
            <a href={facebookHref} target="_blank" rel="noopener noreferrer" aria-label={t('facebook')} title={t('facebook')} onClick={() => setShareOpen(false)} className={shareBtn}>
              <FacebookMark className="h-4 w-4 text-[#1877F2]" />
            </a>
            <a href={telegramHref} target="_blank" rel="noopener noreferrer" aria-label={t('telegram')} title={t('telegram')} onClick={() => setShareOpen(false)} className={shareBtn}>
              <TelegramMark className="h-4 w-4 text-[#26A5E4]" />
            </a>
            <a href={xHref} target="_blank" rel="noopener noreferrer" aria-label={t('twitter')} title={t('twitter')} onClick={() => setShareOpen(false)} className={shareBtn}>
              <XMark className="h-4 w-4 text-ink" />
            </a>
            <a href={linkedinHref} target="_blank" rel="noopener noreferrer" aria-label={t('linkedin')} title={t('linkedin')} onClick={() => setShareOpen(false)} className={shareBtn}>
              <LinkedInMark className="h-4 w-4 text-[#0A66C2]" />
            </a>
            <a href={redditHref} target="_blank" rel="noopener noreferrer" aria-label={t('reddit')} title={t('reddit')} onClick={() => setShareOpen(false)} className={shareBtn}>
              <RedditMark className="h-4 w-4 text-[#FF4500]" />
            </a>
            <a href={mailHref} aria-label={t('email')} title={t('email')} onClick={() => setShareOpen(false)} className={shareBtn}>
              <Mail className="h-4 w-4 text-sub" />
            </a>
            {canNativeShare && (
              <button type="button" onClick={handleNativeShare} aria-label={t('moreOptions')} title={t('moreOptions')} className={shareBtn}>
                <Share2 className="h-4 w-4 text-muted-ink" />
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