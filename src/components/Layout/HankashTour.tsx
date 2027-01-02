import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStudentProfile } from '../../contexts/StudentProfileContext';
import { firstName } from '../../lib/studentProfile';
import { markTourDone, tourDone } from '../../lib/tour';
import { HankashBubble } from './HankashBubble';

/* أول مرة يفتح فيها طالب جديد المنصة: حنكش بيرحب بيه باسمه وبيشرحله المنصة
   كلها في كام خطوة. مرة واحدة لكل طالب (العلم مربوط بوقت حفظ البروفايل)،
   وبيقدر يعيدها من الإعدادات. */

const SHOW_AFTER_MS = 2500;

export function HankashTour() {
  const { profile } = useStudentProfile();
  const { pathname } = useLocation();
  const [step, setStep] = useState(-1);
  const [shown, setShown] = useState(false);
  const name = firstName(profile?.fullName || '');

  const steps = [
    {
      title: 'أهلاً',
      lines: [
        `أهلاً يا ${name || 'صاحبي'} 👋`,
        'أنا حنكش، مساعدك في المنصة. خليني في دقيقة أوريك كل حاجة، وبعدها مش هزعجك.',
      ],
    },
    {
      title: 'المواد والملفات',
      lines: [
        'من «المواد» توصل لكل محاضرات وشيتات وسكاشن وامتحانات فرقتك، مادة مادة.',
        'وأي ملف بيتفتح جوه التطبيق على طول — التنزيل اختياري لو عايزه على الجهاز.',
      ],
    },
    {
      title: 'الاختبارات',
      lines: [
        '«الاختبارات» فيها امتحانات كل مادة، وكويزات بتصححلك سؤال بسؤال.',
        'و«لوحة تقدمي» بتوريك كل كويز جبت فيه كام.',
      ],
    },
    {
      title: 'يومك',
      lines: [
        '«الجدول» فيه محاضرات سكشنك، و«خطة المذاكرة» بتحدد هدفك اليومي.',
        'و«المؤقت» بومودورو: 25 دقيقة تركيز و5 راحة.',
      ],
    },
    {
      title: 'وأنا',
      lines: [
        'وأنا في صفحة «اسأل حنكش»: اسألني أي حاجة في أي مادة، أو ارفع صورة من المحاضرة وأنا أقراها.',
        'وفي كل صفحة هتلاقيني بقولك هي بتعمل إيه، وبعدها بمشي.',
      ],
    },
  ];

  const finish = () => {
    markTourDone(profile?.savedAt);
    setShown(false);
    window.setTimeout(() => setStep(-1), 350);
  };

  const start = () => {
    setStep(0);
    setShown(true);
  };

  useEffect(() => {
    if (!profile) return;
    if (tourDone(profile.savedAt)) return;
    /* الامتحانات والكويزات مستثناة: البابل بيقعد فوق خانة الإجابة في ورقة
       بوقت، فمينفعش يفتح هناك أصلاً. الجولة بتستنى أول صفحة عادية. */
    if (pathname.startsWith('/exams')) return;
    const timer = window.setTimeout(start, SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, pathname]);

  /* «شوف الجولة تاني» من الإعدادات */
  useEffect(() => {
    const restart = () => start();
    window.addEventListener('dtu-tour-restart', restart);
    return () => window.removeEventListener('dtu-tour-restart', restart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (step < 0) return null;
  const current = steps[step];

  return (
    <HankashBubble
      title={current.title}
      shown={shown}
      lines={current.lines}
      onClose={finish}
      action={{
        label: step === steps.length - 1 ? 'يلا نبدأ' : 'التالي',
        onClick: () => {
          if (step === steps.length - 1) finish();
          else setStep(step + 1);
        },
      }}
      footer={
        step < steps.length - 1 ? (
          <button type="button" onClick={finish} className="h-8 px-2 text-micro font-medium text-muted-ink cursor-pointer">
            تخطي
          </button>
        ) : (
          <span className="text-[10px] text-muted-ink">
            {step + 1} / {steps.length}
          </span>
        )
      }
    />
  );
}
