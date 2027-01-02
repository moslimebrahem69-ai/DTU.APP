import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { RatingPrompt, trackAppOpen } from '../Feedback/RatingPrompt';
import { PageGuide } from './PageGuide';
import { PrayerNudge } from './PrayerNudge';
import { HankashTour } from './HankashTour';
import { startAnalytics, trackView } from '../../lib/analytics';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();

  useEffect(() => {
    trackAppOpen();
    startAnalytics();
  }, []);

  /* كل صفحة بتفتح بتتسجل مرة واحدة، من غير ما تستنى الشبكة */
  useEffect(() => {
    trackView(location.pathname);
  }, [location.pathname]);
  return (
    <div className="min-h-screen bg-canvas" style={{ minHeight: '100dvh' }}>
      <Header />
      <main className="pt-14 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-10">

          {/* زر «الرئيسية» اللي فوق اتشال من كل الصفحات: الشريط السفلي فيه الرئيسية،
              والهيدر في الديسكتوب فيه نفس التنقّل. تغيير واحد هنا بيغطي أي صفحة جديدة. */}

          {/* كل تنقّل بين الصفحات: فيد قصير مع صعود بسيط، من نفس التوكنز */}
          <div key={location.pathname} className="route-enter">
            {children}
          </div>
        </div>
      </main>

      {/* الشريط السفلي: ثابت فوق المحتوى، وبمساحة أمان تحت للـ iPhone */}
      <BottomNav />
      <RatingPrompt />
      {/* حنكش في الرئيسية بس: الجولة وشرح الصفحات مكانهم هناك، وأي صفحة
          تانية بيبقى ساكت تمامًا — لا كلام ولا صوت ولا بابل. */}
      {location.pathname === '/' && (
        <>
          <HankashTour />
          <PageGuide />
        </>
      )}
      <PrayerNudge />

      {/* The floating tutor button is gone: the tutor is a row on the home screen. */}
    </div>
  );
}
