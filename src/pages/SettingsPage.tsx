import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Moon, Pencil, Sun, Trash2, UserRound } from 'lucide-react';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { useTheme } from '../contexts/ThemeContext';
import { ProfileForm } from '../components/Onboarding/ProfileForm';
import { describeProfile } from '../lib/studentProfile';

export function SettingsPage() {
  const { profile, save, reset } = useStudentProfile();
  const { theme, setTheme, animationsEnabled, toggleAnimations } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // /settings#edit يفتح الفورم على طول (من كارت البروفايل في القائمة).
  useEffect(() => {
    if (location.hash === '#edit') setEditing(true);
  }, [location.hash]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-2.5 pb-10">
      <header className="mb-1">
        <h1 className="text-head font-bold text-ink">الإعدادات</h1>
        <p className="mt-0.5 text-label text-muted-ink">بياناتك الدراسية وشكل المنصة.</p>
      </header>

      {/* بياناتي الدراسية */}
      <section className="rounded-2xl border border-hair bg-card">
        <div className="flex items-center justify-between gap-2 border-b border-hair px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-micro font-semibold text-muted-ink">
            <UserRound className="h-3 w-3 text-brand" />
            بياناتي الدراسية
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex h-8 items-center gap-1 rounded-lg border border-hair px-2.5 text-micro font-semibold text-brand cursor-pointer"
            >
              <Pencil className="h-3 w-3" />
              تعديل
            </button>
          )}
        </div>

        {editing ? (
          <div className="p-3.5">
            <ProfileForm
              initial={profile}
              submitLabel="حفظ التعديلات"
              onSubmit={(next) => {
                save(next);
                setEditing(false);
                if (location.hash) navigate('/settings', { replace: true });
              }}
            />
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                if (location.hash) navigate('/settings', { replace: true });
              }}
              className="mt-2 h-9 w-full rounded-xl border border-hair text-label font-medium text-sub cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        ) : (
          <dl className="divide-y divide-hair">
            <div className="flex items-baseline justify-between gap-3 px-3.5 py-2.5">
              <dt className="text-micro text-muted-ink">الاسم</dt>
              <dd className="truncate text-body font-semibold text-ink">{profile?.fullName}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 px-3.5 py-2.5">
              <dt className="text-micro text-muted-ink">الفرقة والقسم</dt>
              <dd className="truncate text-body font-medium text-ink">
                {describeProfile(profile).split(' · ').slice(0, 2).join(' · ')}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 px-3.5 py-2.5">
              <dt className="text-micro text-muted-ink">السكشن</dt>
              <dd className="text-body font-medium text-ink tnum">
                {(profile?.section ?? 0).toLocaleString('ar-EG')}
              </dd>
            </div>
          </dl>
        )}
      </section>

      {/* المظهر */}
      <section className="rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2.5 text-micro font-semibold text-muted-ink">
          المظهر
        </div>
        <div className="grid grid-cols-2 gap-1.5 p-3.5">
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
            className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-label font-medium transition-colors cursor-pointer ${
              theme === 'light' ? 'border-brand bg-brand-tint font-semibold text-brand' : 'border-hair bg-card text-sub'
            }`}
          >
            <Sun className="h-4 w-4" />
            نهاري
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-label font-medium transition-colors cursor-pointer ${
              theme === 'dark' ? 'border-brand bg-brand-tint font-semibold text-brand' : 'border-hair bg-card text-sub'
            }`}
          >
            <Moon className="h-4 w-4" />
            ليلي
          </button>
        </div>
        <button
          type="button"
          onClick={toggleAnimations}
          className="flex w-full items-center justify-between gap-3 border-t border-hair px-3.5 py-3 text-start cursor-pointer"
        >
          <span className="text-body font-medium text-ink">الحركة والانتقالات</span>
          <span
            className={`grid h-5 w-5 place-items-center rounded-md border ${
              animationsEnabled ? 'border-brand bg-brand text-brand-ink' : 'border-hair'
            }`}
          >
            {animationsEnabled && <Check className="h-3 w-3" />}
          </span>
        </button>
      </section>

      {/* مسح البيانات */}
      <section className="rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2.5 text-micro font-semibold text-muted-ink">
          بياناتي
        </div>
        {confirmReset ? (
          <div className="space-y-2 p-3.5">
            <p className="text-label text-sub">
              هنمسح اسمك وفرقتك وقسمك وسكشنك من الجهاز، وهترجع لشاشة التسجيل من الأول.
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => reset()}
                className="h-10 flex-1 rounded-xl bg-destructive text-label font-semibold text-white cursor-pointer"
              >
                امسح بياناتي
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-10 flex-1 rounded-xl border border-hair text-label font-medium text-sub cursor-pointer"
              >
                رجوع
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex w-full items-center gap-2 px-3.5 py-3 text-start cursor-pointer"
          >
            <Trash2 className="h-4 w-4 shrink-0 text-destructive" />
            <span className="text-body font-medium text-destructive">مسح بياناتي والبدء من جديد</span>
          </button>
        )}
      </section>
    </div>
  );
}
