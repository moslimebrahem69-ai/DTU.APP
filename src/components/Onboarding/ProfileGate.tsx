import { useEffect } from 'react';
import { Bot } from 'lucide-react';
import { useStudentProfile } from '../../contexts/StudentProfileContext';
import { ProfileForm } from './ProfileForm';
import { trackGate } from '../../lib/analytics';
import type { StudentProfile } from '../../lib/studentProfile';

/** أول تشغيل: مفيش أي حاجة تانية على الشاشة غير التسجيل ده. */
export function ProfileGate() {
  const { save } = useStudentProfile();

  /* قِمع التسجيل: ظهرت البوابة، وبعدها اتسلّمت. الفرق بينهم هو اللي بيسيب المنصة. */
  useEffect(() => {
    trackGate('gate_view');
  }, []);

  const handleSave = (profile: StudentProfile) => {
    save(profile);
    trackGate('gate_submit');
  };

  return (
    <div className="min-h-screen bg-canvas px-4 py-8" style={{ minHeight: '100dvh' }}>
      <div className="mx-auto w-full max-w-md">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-brand text-brand-ink">
            <Bot className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-title font-bold text-ink">منصة DTU</div>
            <div className="text-micro text-muted-ink">منصتك الهندسية المتكاملة</div>
          </div>
        </div>

        <h1 className="text-display font-bold leading-tight text-ink">عرّفنا بنفسك</h1>
        <p className="mt-1.5 text-label leading-relaxed text-sub">
          بياناتك بتفضل على جهازك، وبنستخدمها نجيب لك جدول سكشنك ومواد فرقتك وامتحاناتك بس.
        </p>

        <div className="mt-5 rounded-2xl border border-hair bg-card p-3.5">
          <ProfileForm submitLabel="يلا نبدأ" onSubmit={handleSave} />
        </div>

        <p className="mt-3 text-center text-micro text-muted-ink">
          تقدر تعدّل بياناتك في أي وقت من الإعدادات.
        </p>
      </div>
    </div>
  );
}
