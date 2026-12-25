import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from './Header';
import { BackgroundAnimation } from '../Animations/BackgroundAnimation';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { i18n } = useTranslation();

  const isHomePage = location.pathname === '/';
  const isRtl = i18n.language === 'ar' || document.documentElement.dir === 'rtl';

  return (
    <div className="min-h-screen bg-background">
      <BackgroundAnimation />
      <Header />
      <main className="pt-14 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-10">

          {/* زر الرجوع للرئيسية - يظهر فقط في الصفحات الفرعية */}
          <AnimatePresence>
            {!isHomePage && (
              <motion.div
                initial={{ opacity: 0, x: isRtl ? 8 : -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isRtl ? 8 : -8 }}
                transition={{ duration: 0.18 }}
                className="mb-3"
              >
                <button
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-hair bg-card text-label font-medium text-muted-foreground hover:text-foreground hover:border-brand/40 transition-colors cursor-pointer"
                >
                  {isRtl ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
                  <span>الرئيسية</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {children}
        </div>
      </main>

      {/* The floating tutor button is gone: the tutor is a row on the home screen. */}
    </div>
  );
}
