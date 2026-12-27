import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { RatingPrompt, trackAppOpen } from '../Feedback/RatingPrompt';
import { startAnalytics, trackView } from '../../lib/analytics';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { i18n } = useTranslation();

  const isHomePage = location.pathname === '/';
  /* الشات عنده «الرئيسية» في الشريط السفلي، فزر الرجوع فوق بيبقى مكرر */
  const hideBackButton = location.pathname === '/ai-tutor';

  useEffect(() => {
    trackAppOpen();
    startAnalytics();
  }, []);

  /* كل صفحة بتفتح بتتسجل مرة واحدة، من غير ما تستنى الشبكة */
  useEffect(() => {
    trackView(location.pathname);
  }, [location.pathname]);
  const isRtl = i18n.language === 'ar' || document.documentElement.dir === 'rtl';

  return (
    <div className="min-h-screen bg-canvas" style={{ minHeight: '100dvh' }}>
      <Header />
      <main className="pt-14 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-10">

          {/* زر الرجوع للرئيسية - يظهر فقط في الصفحات الفرعية */}
          <AnimatePresence>
            {!isHomePage && !hideBackButton && (
              <motion.div
                initial={{ opacity: 0, x: isRtl ? 8 : -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isRtl ? 8 : -8 }}
                transition={{ duration: 0.18 }}
                className="mb-2"
              >
                <button
                  onClick={() => navigate('/')}
                  aria-label="رجوع للرئيسية"
                  className="inline-flex items-center gap-1 h-7 rounded-full border border-hair tap-44 bg-card pe-2 ps-1 text-label font-medium text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground cursor-pointer"
                >
                  {isRtl ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
                  <span>الرئيسية</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* كل تنقّل بين الصفحات: فيد قصير مع صعود بسيط، من نفس التوكنز */}
          <div key={location.pathname} className="route-enter">
            {children}
          </div>
        </div>
      </main>

      {/* الشريط السفلي: ثابت فوق المحتوى، وبمساحة أمان تحت للـ iPhone */}
      <BottomNav />
      <RatingPrompt />

      {/* The floating tutor button is gone: the tutor is a row on the home screen. */}
    </div>
  );
}
