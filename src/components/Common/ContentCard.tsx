import React, { useState } from 'react';
import { ExternalLink, Copy, Share2, Star } from 'lucide-react';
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

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: description,
          url: url,
        });
      } catch (err) {
        console.error('Error sharing: ', err);
      }
    } else {
      handleCopyLink();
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
            className="flex-1 h-8 sm:h-9 text-xs font-bold rounded-lg"
          >
            <ExternalLink className="h-3.5 w-3.5 mr-1 rtl:ml-1" />
            زيارة
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            className="h-8 w-8 sm:h-9 sm:w-9 p-0 rounded-lg shrink-0"
            title={t('copyLink') || 'نسخ'}
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
          
          <Button
            variant="outline" 
            size="sm"
            onClick={handleShare}
            className="h-8 w-8 sm:h-9 sm:w-9 p-0 rounded-lg shrink-0"
            title={t('share') || 'مشاركة'}
          >
            <Share2 className="h-3.5 w-3.5" />
          </Button>
        </div>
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