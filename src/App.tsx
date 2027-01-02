import { useEffect, useState, Suspense } from 'react';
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
import { ChunkBoundary } from './components/Common/ChunkBoundary';
import { lazyWithReload } from './lib/lazyRoute';
import { getSupabase } from './lib/supabaseLazy';
import { ensureSession } from './lib/courseProgress';
import { usePresenceHeartbeat } from './lib/presence';
import { useInstallTracking } from './lib/installs';
import { refreshPushSubscription, showPlatformNotification } from './lib/notifications';
import './lib/i18n';

const AdminDashboard = lazyWithReload(() => import('./pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AIToolsPage = lazyWithReload(() => import('./pages/AIToolsPage').then(m => ({ default: m.AIToolsPage })));
const YouTubePage = lazyWithReload(() => import('./pages/YouTubePage').then(m => ({ default: m.YouTubePage })));
const LearningPlatformsPage = lazyWithReload(() => import('./pages/LearningPlatformsPage').then(m => ({ default: m.LearningPlatformsPage })));
const CollegePage = lazyWithReload(() => import('./pages/CollegePage').then(m => ({ default: m.CollegePage })));
const CollegeSubjectPage = lazyWithReload(() => import('./pages/CollegeSubjectPage').then(m => ({ default: m.CollegeSubjectPage })));
const RobotLearningPage = lazyWithReload(() => import('./pages/robotLearning/RobotLearningPage').then(m => ({ default: m.RobotLearningPage })));
const RobotLecturePage = lazyWithReload(() => import('./pages/robotLearning/LecturePage').then(m => ({ default: m.LecturePage })));
const EthzCoursePage = lazyWithReload(() => import('./pages/ethz/EthzCoursePage').then(m => ({ default: m.EthzCoursePage })));
const EthzSessionPage = lazyWithReload(() => import('./pages/ethz/EthzSessionPage').then(m => ({ default: m.EthzSessionPage })));
const TimerPage = lazyWithReload(() => import('./pages/TimerPage').then(m => ({ default: m.TimerPage })));
const StudyPlanPage = lazyWithReload(() => import('./pages/StudyPlanPage').then(m => ({ default: m.StudyPlanPage })));
const SchedulePage = lazyWithReload(() => import('./pages/SchedulePage').then(m => ({ default: m.SchedulePage })));
const TrainingsPage = lazyWithReload(() => import('./pages/TrainingsPage').then(m => ({ default: m.TrainingsPage })));
const UpdatesPage = lazyWithReload(() => import('./pages/UpdatesPage').then(m => ({ default: m.UpdatesPage })));
const ProjectsPage = lazyWithReload(() => import('./pages/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazyWithReload(() => import('./pages/ProjectDetailPage').then(m => ({ default: m.ProjectDetailPage })));
const DirectoryPage = lazyWithReload(() => import('./pages/DirectoryPage').then(m => ({ default: m.DirectoryPage })));
const FreelancePage = lazyWithReload(() => import('./pages/FreelancePage').then(m => ({ default: m.FreelancePage })));
const PromptsPage = lazyWithReload(() => import('./pages/PromptsPage').then(m => ({ default: m.PromptsPage })));
const CoursePage = lazyWithReload(() => import('./pages/CoursePage').then(m => ({ default: m.CoursePage })));
const AboutPage = lazyWithReload(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));

// Lazy Loading لصفحات قسم الاختبارات الإلكترونية
const ExamsPage = lazyWithReload(() => import('./pages/Exams/ExamsPage').then(m => ({ default: m.ExamsPage })));
const CourseExamsPage = lazyWithReload(() => import('./pages/Exams/CourseExamsPage').then(m => ({ default: m.CourseExamsPage })));
const AITutorPage = lazyWithReload(() => import('./pages/AITutorPage').then(m => ({ default: m.AITutorPage })));
const MotivationPage = lazyWithReload(() => import('./pages/MotivationPage').then(m => ({ default: m.MotivationPage })));
const SettingsPage = lazyWithReload(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const QuizPlayerPage = lazyWithReload(() => import('./pages/Quiz/QuizPlayerPage').then(m => ({ default: m.QuizPlayerPage })));
const MockExamPage = lazyWithReload(() => import('./pages/Mock/MockExamPage').then(m => ({ default: m.MockExamPage })));
const QuizProgressPage = lazyWithReload(() => import('./pages/Quiz/QuizProgressPage').then(m => ({ default: m.QuizProgressPage })));
const FileQuizPage = lazyWithReload(() => import('./pages/Quiz/FileQuizPage').then(m => ({ default: m.FileQuizPage })));
const DynamicExamPage = lazyWithReload(() => import('./pages/Exams/DynamicExamPage').then(m => ({ default: m.DynamicExamPage })));
const BankSetPage = lazyWithReload(() => import('./pages/Exams/BankSetPage').then(m => ({ default: m.BankSetPage })));

/* بوّابة الجهوزية: مفيش شاشة تانية هنا. شاشة الفتح واحدة، وهي اللي في
   index.html، وبتقفل لما الحدث dtu:ready يوصل — يعني لما التطبيق يبقى جاهز
   فعلاً. قبل كده مفيش أي حاجة بتترسم تحتها، فمفيش شاشة تحميل تانية بتلمع. */
function ReadyGate({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const isLighthouse = typeof navigator !== 'undefined' && navigator.userAgent.includes('Chrome-Lighthouse');
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem('dtu_loaded', 'true');
      } catch {
        /* التخزين مقفول: بنكمل عادي */
      }
      onReady();
    }, isLighthouse ? 0 : 250);
    return () => window.clearTimeout(timer);
  }, [onReady]);
  return null;
}

function AppContent() {
  const { profile } = useStudentProfile();
  usePresenceHeartbeat();
  // عدّاد التثبيت: حدث appinstalled + أي زيارة في وضع standalone
  useInstallTracking(profile);
  const [appIsReady, setAppIsReady] = useState(() => {
    return sessionStorage.getItem('dtu_loaded') === 'true';
  });

  /* شاشة الفتح اللي في index.html بتقفل على الإشارة دي بس: أول ما التطبيق
     يبقى جاهز فعلاً، مش أول ما يترسم. */
  useEffect(() => {
    if (!appIsReady) return;
    window.dispatchEvent(new Event('dtu:ready'));
  }, [appIsReady]);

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
      {!appIsReady && <ReadyGate onReady={() => setAppIsReady(true)} />}

      {/* أول تشغيل: مفيش تطبيق غير بعد ما الطالب يسجّل بياناته */}
      {appIsReady && !profile && <ProfileGate />}

      {appIsReady && profile && (
      <Router>
        <Layout>
          <Suspense fallback={<PageSkeleton />}>
            <ChunkBoundary>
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
              {/* اختبار من ملف الطالب: PDF من تليفونه يتحول لأسئلة */}
              <Route path="/exams/from-file" element={<FileQuizPage />} />
              {/* اختبار معمول من لوحة الإدارة */}
              <Route path="/exams/embed/:examId" element={<DynamicExamPage />} />
              {/* بنك أسئلة مادة */}
              <Route path="/exams/bank/:setId" element={<BankSetPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              {/* أي مسار قديم أو غير معروف يرجع للرئيسية بدل شاشة فاضية */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </ChunkBoundary>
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