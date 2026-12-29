import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, BellRing, Check, Moon, Pencil, Sun, Trash2, UserRound } from 'lucide-react';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { useTheme } from '../contexts/ThemeContext';
import { ProfileForm } from '../components/Onboarding/ProfileForm';
import { describeProfile } from '../lib/studentProfile';
import { PRAYER_CITIES, cityById } from '../lib/prayerTimes';
import {
  pushStatus,
  showPlatformNotification,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
  type PushStatus,
} from '../lib/notifications';

const PUSH_OFF_KEY = 'dtu-push-off';
const HINKISH_OFF_KEY = 'dtu-hinkish-off';
const PRAYER_CITY_KEY = 'dtu-prayer-city';
const HINKISH_HIDE_MS = 30 * 60 * 1000;

/** حنكش مخفي لحد امتى؟ صفر يعني ظاهر. القيمة القديمة "1" بتتعتبر خلصت. */
function readHinkishUntil(): number {
  try {
    const raw = Number(localStorage.getItem(HINKISH_OFF_KEY) || 0);
    if (Number.isFinite(raw) && raw > Date.now()) return raw;
    if (localStorage.getItem(HINKISH_OFF_KEY)) localStorage.removeItem(HINKISH_OFF_KEY);
  } catch {
    /* مش قادرين نقرا: بنعتبره ظاهر */
  }
  return 0;
}

export function SettingsPage() {
  const { profile, save, reset } = useStudentProfile();
  const { theme, setTheme, animationsEnabled, toggleAnimations } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [push, setPush] = useState<PushStatus>(() => pushStatus());
  const [pushOff, setPushOff] = useState(() => localStorage.getItem(PUSH_OFF_KEY) === '1');
  const [pushBusy, setPushBusy] = useState(false);
  /* حنكش: الإخفاء مؤقت (نص ساعة) وبيتخزن كوقت، فالسطر ده بيقوله امتى يرجع
     وبيقدّر يرجّعه على طول. */
  const [hinkishUntil, setHinkishUntil] = useState(readHinkishUntil);
  const [prayerCity, setPrayerCity] = useState(() => cityById(localStorage.getItem(PRAYER_CITY_KEY)).id);

  const enablePush = async () => {
    setPushBusy(true);
    const permission = await subscribeToPushNotifications(profile?.yearId, profile?.deptId);
    if (permission === 'granted') {
      localStorage.removeItem(PUSH_OFF_KEY);
      setPushOff(false);
      void showPlatformNotification(
        'إشعارات DTU شغالة ✅',
        'هيوصلك أي تدريب أو إعلان أو ماتريال جديد على طول.'
      );
    }
    setPush(pushStatus());
    setPushBusy(false);
  };

  const disablePush = async () => {
    setPushBusy(true);
    await unsubscribeFromPushNotifications();
    localStorage.setItem(PUSH_OFF_KEY, '1');
    setPushOff(true);
    setPush(pushStatus());
    setPushBusy(false);
  };

  /* حنكش مخفي ولا لأ. لو رجّعناه بنروّح للرئيسية على طول عشان يشوفه رجع. */
  const hinkishHidden = hinkishUntil > 0;
  const toggleHinkish = () => {
    try {
      if (hinkishHidden) localStorage.removeItem(HINKISH_OFF_KEY);
      else localStorage.setItem(HINKISH_OFF_KEY, String(Date.now() + HINKISH_HIDE_MS));
    } catch {
      /* مش مشكلة: الحالة في الذاكرة كفاية للجلسة دي */
    }
    const next = hinkishHidden ? 0 : Date.now() + HINKISH_HIDE_MS;
    setHinkishUntil(next);
    if (!next) navigate('/');
  };
  const changePrayerCity = (id: string) => {
    setPrayerCity(id);
    try {
      localStorage.setItem(PRAYER_CITY_KEY, id);
    } catch {
      /* مش مشكلة */
    }
  };

  const hinkishBackAt = hinkishHidden
    ? new Date(hinkishUntil).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    : '';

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

      {/* الإشعارات */}
      <section className="rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2.5 text-micro font-semibold text-muted-ink">
          الإشعارات
        </div>

        <div className="px-3.5 py-3">
          <div className="flex items-start gap-2">
            {push.state === 'granted' && !pushOff ? (
              <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            ) : (
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-muted-ink" />
            )}
            <div className="min-w-0">
              <div className="text-body font-semibold text-ink">
                {push.state === 'granted' && !pushOff ? 'الإشعارات مفعّلة' : 'إشعارات المنصة'}
              </div>
              {push.needsInstall ? (
                /* أندرويد هو الأساس هنا: أغلب الطلبة عليه، والخطوات بتختلف.
                   الآيفون سطر تاني، مش الشرح الأساسي. */
                <div className="mt-0.5 space-y-1.5 text-micro leading-relaxed text-muted-ink">
                  <p>
                    <span className="font-semibold text-sub">على أندرويد (كروم):</span> اضغط النقط التلاتة فوق
                    ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»، وبعدها افتح المنصة من الأيقونة
                    وفعّل الإشعارات من هنا.
                  </p>
                  <p>
                    <span className="font-semibold text-sub">على الآيفون (سفاري):</span> زر المشاركة
                    ← «إضافة إلى الشاشة الرئيسية»، وبعدها افتحها من الأيقونة.
                  </p>
                </div>
              ) : (
              <p className="mt-0.5 text-micro leading-relaxed text-muted-ink">
                {push.unsupportedReason === 'browser'
                    ? 'المتصفح ده مش بيدعم إشعارات الويب. افتح المنصة من كروم على أندرويد أو سفاري على آيفون (16.4 وأحدث).'
                    : push.state === 'denied'
                      ? 'الإشعارات متقفولة من إعدادات المتصفح. افتح إعدادات الموقع في المتصفح واسمح بالإشعارات، وبعدها ارجع هنا.'
                      : push.state === 'granted' && !pushOff
                        ? 'أي تدريب أو إعلان أو ماتريال جديد هيوصلك إشعار على التليفون، والمنصة مقفولة كمان.'
                        : 'هنبعتلك أي تدريب أو إعلان أو ماتريال جديد يخص فرقتك وقسمك. مش هتوصلك رسايل دعائية.'}
              </p>
              )}
            </div>
          </div>

          {push.state === 'granted' && !pushOff && (
            <button
              type="button"
              onClick={disablePush}
              disabled={pushBusy}
              className="mt-2.5 h-9 w-full rounded-xl border border-hair text-label font-medium text-sub transition-colors disabled:opacity-60 cursor-pointer"
            >
              {pushBusy ? 'جاري القفل…' : 'اقفل الإشعارات على الجهاز ده'}
            </button>
          )}

          {(push.state === 'default' || pushOff) && !push.needsInstall && push.unsupportedReason === null && (
            <button
              type="button"
              onClick={enablePush}
              disabled={pushBusy}
              className="mt-2.5 h-10 w-full rounded-xl bg-brand text-label font-semibold text-brand-ink transition-opacity disabled:opacity-60 cursor-pointer"
            >
              {pushBusy ? 'جاري التفعيل…' : 'فعّل الإشعارات'}
            </button>
          )}
        </div>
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
        <button
          type="button"
          onClick={toggleHinkish}
          aria-pressed={!hinkishHidden}
          className="flex w-full items-center justify-between gap-3 border-t border-hair px-3.5 py-3 text-start cursor-pointer"
        >
          <span className="min-w-0">
            <span className="block text-body font-medium text-ink">حنكش في الرئيسية</span>
            <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">
              {hinkishHidden
                ? `مخفي لحد ${hinkishBackAt}. دوس هنا يرجعللك على طول.`
                : 'ظاهر في الرئيسية. لو خفيته بيرجع لوحده بعد نص ساعة.'}
            </span>
          </span>
          <span
            className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
              hinkishHidden ? 'border-hair' : 'border-brand bg-brand text-brand-ink'
            }`}
          >
            {!hinkishHidden && <Check className="h-3 w-3" />}
          </span>
        </button>
      </section>

      {/* حنكش والصلاة */}
      <section className="rounded-2xl border border-hair bg-card">
        <div className="border-b border-hair px-3.5 py-2.5 text-micro font-semibold text-muted-ink">
          حنكش والصلاة
        </div>
        <div className="flex items-center justify-between gap-3 px-3.5 py-3">
          <label htmlFor="prayer-city" className="min-w-0">
            <span className="block text-body font-medium text-ink">مدينة مواقيت الصلاة</span>
            <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">
              حنكش بيحسب المواقيت على الجهاز، ويقولك لما يدخل وقت الصلاة.
            </span>
          </label>
          <select
            id="prayer-city"
            value={prayerCity}
            onChange={(event) => changePrayerCity(event.target.value)}
            className="h-9 max-w-[10rem] shrink-0 rounded-xl border border-hair bg-background px-2 text-micro font-semibold text-ink"
          >
            {PRAYER_CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('dtu-tour-restart'))}
          className="flex w-full items-center justify-between gap-3 border-t border-hair px-3.5 py-3 text-start cursor-pointer"
        >
          <span className="min-w-0">
            <span className="block text-body font-medium text-ink">جولة حنكش</span>
            <span className="mt-0.5 block text-micro leading-relaxed text-muted-ink">
              شرح المنصة كلها من أولها، زي أول مرة.
            </span>
          </span>
          <span className="shrink-0 text-micro font-semibold text-brand">شوفها تاني</span>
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
