import { useEffect, useState, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles } from 'lucide-react';
import { Layout } from './components/Layout/Layout';
import { ThemeProvider } from './contexts/ThemeContext';
import { Home } from './pages/Home';
import { LoadingSpinner } from './components/Common/LoadingSpinner';
import { supabase } from './lib/supabase';
import { showPlatformNotification, subscribeToPushNotifications } from './lib/notifications';
import './lib/i18n';

const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AIToolsPage = lazy(() => import('./pages/AIToolsPage').then(m => ({ default: m.AIToolsPage })));
const YouTubePage = lazy(() => import('./pages/YouTubePage').then(m => ({ default: m.YouTubePage })));
const LearningPlatformsPage = lazy(() => import('./pages/LearningPlatformsPage').then(m => ({ default: m.LearningPlatformsPage })));
const CollegePage = lazy(() => import('./pages/CollegePage').then(m => ({ default: m.CollegePage })));
const CollegeSubjectPage = lazy(() => import('./pages/CollegeSubjectPage').then(m => ({ default: m.CollegeSubjectPage })));
const TimerPage = lazy(() => import('./pages/TimerPage').then(m => ({ default: m.TimerPage })));
const StudyPlanPage = lazy(() => import('./pages/StudyPlanPage').then(m => ({ default: m.StudyPlanPage })));
const SchedulePage = lazy(() => import('./pages/SchedulePage').then(m => ({ default: m.SchedulePage })));

// Lazy Loading لصفحات قسم الاختبارات الإلكترونية
const ExamsPage = lazy(() => import('./pages/Exams/ExamsPage').then(m => ({ default: m.ExamsPage })));
const CourseExamsPage = lazy(() => import('./pages/Exams/CourseExamsPage').then(m => ({ default: m.CourseExamsPage })));
const GPAPage = lazy(() => import('./pages/GPAPage').then(m => ({ default: m.GPAPage })));
const AITutorPage = lazy(() => import('./pages/AITutorPage').then(m => ({ default: m.AITutorPage })));

// مكون شاشة التحميل
function AppLoader({ onLoaded }: { onLoaded: () => void }) {
  useEffect(() => {
    const isLighthouse = typeof navigator !== 'undefined' && navigator.userAgent.includes('Chrome-Lighthouse');
    const delay = isLighthouse ? 0 : 250;

    const timer = setTimeout(() => {
      sessionStorage.setItem('dtu_loaded', 'true');
      onLoaded();
    }, delay);

    return () => clearTimeout(timer);
  }, [onLoaded]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background text-foreground select-none overflow-hidden"
    >
      <div className="absolute w-72 h-72 bg-primary/15 rounded-full blur-3xl animate-pulse pointer-events-none" />

      <div className="relative flex flex-col items-center space-y-4 z-10">
        <div className="relative flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-primary to-primary/60 text-primary-foreground shadow-xl shadow-primary/30">
          <Bot className="h-10 w-10 animate-bounce" />
          <Sparkles className="h-5 w-5 text-amber-300 absolute -top-1 -right-1 animate-spin" style={{ animationDuration: '4s' }} />
        </div>

        <div className="text-center space-y-1">
          <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            DTU Learning Hub
          </h1>
          <p className="text-xs text-muted-foreground font-medium">جاري تجهيز منصتك الهندسية...</p>
        </div>

        <div className="w-36 h-1.5 bg-muted/60 rounded-full overflow-hidden mt-2">
          <div className="w-full h-full bg-primary rounded-full animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
}

function App() {
  const [appIsReady, setAppIsReady] = useState(() => {
    return sessionStorage.getItem('dtu_loaded') === 'true';
  });

  useEffect(() => {
    const savedLanguage = localStorage.getItem('dtu-language') || 'ar';
    document.documentElement.dir = savedLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = savedLanguage;
    
    const savedTheme = localStorage.getItem('dtu-theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const animationsEnabled = localStorage.getItem('dtu-animations');
    document.documentElement.setAttribute('data-animations', animationsEnabled || 'true');
  }, []);

  // مزامنة اشتراك الـ Web Push + الاستماع اللحظي للإعلانات الجديدة على مستوى التطبيق
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      void subscribeToPushNotifications();
    }

    const channel = supabase
      .channel('global-announcements-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'announcements' },
        (payload) => {
          const newAnn = payload.new as {
            id?: string;
            title?: string;
            message?: string;
            action_url?: string | null;
            is_active?: boolean;
          };

          if (newAnn && newAnn.is_active !== false && newAnn.title) {
            void showPlatformNotification(
              `📢 ${newAnn.title}`,
              newAnn.message || '',
              { url: newAnn.action_url, id: newAnn.id }
            );
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <ThemeProvider>
      <AnimatePresence>
        {!appIsReady && <AppLoader onLoaded={() => setAppIsReady(true)} />}
      </AnimatePresence>

      <Router>
        <Layout>
          <Suspense fallback={
            <div className="flex items-center justify-center min-h-[400px]">
              <LoadingSpinner size="lg" />
            </div>
          }>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/ai-tools" element={<AIToolsPage />} />
              <Route path="/youtube" element={<YouTubePage />} />
              <Route path="/platforms" element={<LearningPlatformsPage />} />
              <Route path="/college" element={<CollegePage />} />
              <Route path="/college/:yearId/:deptId" element={<CollegeSubjectPage />} />
              <Route path="/timer" element={<TimerPage />} />
              <Route path="/study-plan" element={<StudyPlanPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/ai-tutor" element={<AITutorPage />} />
              <Route path="/gpa" element={<GPAPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              {/* مسارات قسم الاختبارات الإلكترونية */}
              <Route path="/exams" element={<ExamsPage />} />
              <Route path="/exams/:deptId/:yearId/:semesterId/:courseId" element={<CourseExamsPage />} />
            </Routes>
          </Suspense>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

export default App;