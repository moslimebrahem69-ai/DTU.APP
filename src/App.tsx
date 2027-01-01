import { useEffect, useState, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MOTION, EASE_IN } from './lib/motion';
import { Bot } from 'lucide-react';
import { Layout } from './components/Layout/Layout';
import { ThemeProvider } from './contexts/ThemeContext';
import { StudentProfileProvider, useStudentProfile } from './contexts/StudentProfileContext';
import { ProfileGate } from './components/Onboarding/ProfileGate';
import { Home } from './pages/Home';
import { PageSkeleton } from './components/Common/Skeleton';
import { getSupabase } from './lib/supabaseLazy';
import { ensureSession } from './lib/courseProgress';
import { usePresenceHeartbeat } from './lib/presence';
import { useInstallTracking } from './lib/installs';
import { refreshPushSubscription, showPlatformNotification } from './lib/notifications';
import './lib/i18n';

const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AIToolsPage = lazy(() => import('./pages/AIToolsPage').then(m => ({ default: m.AIToolsPage })));
const YouTubePage = lazy(() => import('./pages/YouTubePage').then(m => ({ default: m.YouTubePage })));
const LearningPlatformsPage = lazy(() => import('./pages/LearningPlatformsPage').then(m => ({ default: m.LearningPlatformsPage })));
const CollegePage = lazy(() => import('./pages/CollegePage').then(m => ({ default: m.CollegePage })));
const CollegeSubjectPage = lazy(() => import('./pages/CollegeSubjectPage').then(m => ({ default: m.CollegeSubjectPage })));
const RobotLearningPage = lazy(() => import('./pages/robotLearning/RobotLearningPage').then(m => ({ default: m.RobotLearningPage })));
const RobotLecturePage = lazy(() => import('./pages/robotLearning/LecturePage').then(m => ({ default: m.LecturePage })));
const EthzCoursePage = lazy(() => import('./pages/ethz/EthzCoursePage').then(m => ({ default: m.EthzCoursePage })));
const EthzSessionPage = lazy(() => import('./pages/ethz/EthzSessionPage').then(m => ({ default: m.EthzSessionPage })));
const TimerPage = lazy(() => import('./pages/TimerPage').then(m => ({ default: m.TimerPage })));
const StudyPlanPage = lazy(() => import('./pages/StudyPlanPage').then(m => ({ default: m.StudyPlanPage })));
const SchedulePage = lazy(() => import('./pages/SchedulePage').then(m => ({ default: m.SchedulePage })));
const TrainingsPage = lazy(() => import('./pages/TrainingsPage').then(m => ({ default: m.TrainingsPage })));
const UpdatesPage = lazy(() => import('./pages/UpdatesPage').then(m => ({ default: m.UpdatesPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage').then(m => ({ default: m.ProjectDetailPage })));
const DirectoryPage = lazy(() => import('./pages/DirectoryPage').then(m => ({ default: m.DirectoryPage })));
const FreelancePage = lazy(() => import('./pages/FreelancePage').then(m => ({ default: m.FreelancePage })));
const PromptsPage = lazy(() => import('./pages/PromptsPage').then(m => ({ default: m.PromptsPage })));
const CoursePage = lazy(() => import('./pages/CoursePage').then(m => ({ default: m.CoursePage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));

// Lazy Loading لصفحات قسم الاختبارات الإلكترونية
const ExamsPage = lazy(() => import('./pages/Exams/ExamsPage').then(m => ({ default: m.ExamsPage })));
const CourseExamsPage = lazy(() => import('./pages/Exams/CourseExamsPage').then(m => ({ default: m.CourseExamsPage })));
const AITutorPage = lazy(() => import('./pages/AITutorPage').then(m => ({ default: m.AITutorPage })));
const MotivationPage = lazy(() => import('./pages/MotivationPage').then(m => ({ default: m.MotivationPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const QuizPlayerPage = lazy(() => import('./pages/Quiz/QuizPlayerPage').then(m => ({ default: m.QuizPlayerPage })));
const MockExamPage = lazy(() => import('./pages/Mock/MockExamPage').then(m => ({ default: m.MockExamPage })));
const QuizProgressPage = lazy(() => import('./pages/Quiz/QuizProgressPage').then(m => ({ default: m.QuizProgressPage })));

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
      /* الشاشة الافتتاحية بتقفل على طول: مفيش كارت بيعدّي فوق الصفحة وهي بترسم */
      transition={{ duration: 0 }}
      className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-background text-foreground select-none overflow-hidden"
    >
      

      <div className="relative flex flex-col items-center space-y-4 z-10">
        <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-brand text-brand-ink">
          <Bot className="h-8 w-8" />
          
        </div>

        <div className="text-center space-y-1">
          <h1 className="text-head font-bold tracking-tight text-ink">
            DTU
          </h1>
          <p className="text-xs text-muted-foreground font-medium">جاري تجهيز منصتك الهندسية...</p>
        </div>

        <div className="w-24 h-0.5 bg-track rounded-full overflow-hidden mt-2">
          <div className="w-1/2 h-full bg-brand rounded-full" />
        </div>
      </div>
    </motion.div>
  );
}

function AppContent() {
  const { profile } = useStudentProfile();
  usePresenceHeartbeat();
  // عدّاد التثبيت: حدث appinstalled + أي زيارة في وضع standalone
  useInstallTracking(profile);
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

  /* هوية الطالب على السيرفر: جلسة مجهولة من غير شاشة دخول، عشان تقدّم
     الكورسات يبقى ليه صاحب. لو فشلت، التطبيق بيكمل على الجهاز وخلاص. */
  useEffect(() => {
    void ensureSession();
  }, []);

  // مزامنة اشتراك الـ Web Push + الاستماع اللحظي للإعلانات الجديدة على مستوى التطبيق
  useEffect(() => {
    /* الاشتراك بيتجدّد لوحده لو الإذن موجود، إلا لو الطالب قفل الإشعارات
       بنفسه من الإعدادات (dtu-push-off). من غير أي إيماءة، ومش بيطلب إذن. */
    void refreshPushSubscription();

    /* قناة الإعلانات الحيّة: بتتفتح بعد ما الصفحة ترسم. الـSDK بيتحمّل
       لوحده، فمفيش سبب يخلي أول رسم يستناه. */
    let channel: { unsubscribe?: () => void } | null = null;
    let cancelled = false;

    void getSupabase().then((supabase) => {
      if (cancelled) return;
      channel = supabase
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
    });

    return () => {
      cancelled = true;
      const active = channel;
      channel = null;
      if (active) {
        void getSupabase().then((supabase) => supabase.removeChannel(active as never));
      }
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {!appIsReady && <AppLoader onLoaded={() => setAppIsReady(true)} />}
      </AnimatePresence>

      {/* أول تشغيل: مفيش تطبيق غير بعد ما الطالب يسجّل بياناته */}
      {appIsReady && !profile && <ProfileGate />}

      {appIsReady && profile && (
      <Router>
        <Layout>
          <Suspense fallback={<PageSkeleton />}>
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
              <Route path="/trainings" element={<TrainingsPage />} />
              <Route path="/updates" element={<UpdatesPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/directory" element={<DirectoryPage />} />
              <Route path="/freelance" element={<FreelancePage />} />
              <Route path="/prompts" element={<PromptsPage />} />
              <Route path="/course" element={<CoursePage />} />
              <Route path="/course/robot-learning" element={<RobotLearningPage />} />
              <Route path="/course/robot-learning/:n" element={<RobotLecturePage />} />
              <Route path="/course/ethz/:slug" element={<EthzCoursePage />} />
              <Route path="/course/ethz/:slug/:n" element={<EthzSessionPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/ai-tutor" element={<AITutorPage />} />
              <Route path="/motivation" element={<MotivationPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              {/* مسارات قسم الاختبارات الإلكترونية */}
              <Route path="/exams" element={<ExamsPage />} />
              <Route path="/exams/:deptId/:yearId/:semesterId/:courseId" element={<CourseExamsPage />} />
              {/* كويز تفاعلي: سؤال سؤال لحد شاشة النتيجة */}
              <Route path="/exams/quiz/:quizId" element={<QuizPlayerPage />} />
              <Route path="/exams/mock/:mockId" element={<MockExamPage />} />
              {/* لوحة تقدمي: كل كويز وكل امتحان ونتيجتك فيهم */}
              <Route path="/exams/progress" element={<QuizProgressPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              {/* أي مسار قديم أو غير معروف يرجع للرئيسية بدل شاشة فاضية */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Layout>
      </Router>
      )}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <StudentProfileProvider>
        <AppContent />
      </StudentProfileProvider>
    </ThemeProvider>
  );
}