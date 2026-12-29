import { getSupabase } from './supabaseLazy';
import { VAPID_PUBLIC_KEY } from './vapid';

/* ── إشعارات الويب (Web Push) ─────────────────────────────────────────────
   الجزء ده بيسجّل جهاز الطالب عند خدمة البوش بتاعة المتصفح، وبيحفظ
   الاشتراك في Supabase عشان السيرفر يبعت له بعد كده.

   الإرسال نفسه مش هنا: الدالة /api/send-push هي اللي بتبعت، والـ Edge
   بتاعتها قاعدة في docs/sql/push.sql. */

export type PushState = 'granted' | 'default' | 'denied' | 'unsupported';

export interface PushStatus {
  state: PushState;
  /** المتصفح بيدعم البوش بس الموقع مش متثبّت على الشاشة الرئيسية (iOS). */
  needsInstall: boolean;
  /** المتصفح نفسه مش بيدعم (متصفح قديم أو insecure context). */
  unsupportedReason: 'ios-install' | 'browser' | null;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/** المفتاح اللي الاشتراك اتعمل بيه. لو مختلف عن مفتاحنا الحالي،
 *  الاشتراك ده ميت ولازم يتعمل من جديد وإلا الإرسال هيرجع 403. */
function sameKey(existing: ArrayBuffer | null | undefined, base64Key: string): boolean {
  if (!existing) return false;
  const a = new Uint8Array(existing);
  const b = urlBase64ToUint8Array(base64Key);
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  if (typeof nav.standalone === 'boolean') return nav.standalone;
  return window.matchMedia?.('(display-mode: standalone)').matches ?? false;
}

/** حالة الإشعارات على الجهاز ده، ومعاها سبب المنع لو مش مدعومة. */
export function pushStatus(): PushStatus {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { state: 'unsupported', needsInstall: false, unsupportedReason: 'browser' };
  }

  const secure = window.isSecureContext || location.hostname === 'localhost';
  const hasApi = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;

  if (!hasApi) {
    // على آيفون الـ Notification مش موجودة أصلاً في تاب سفاري العادي:
    // لازم الموقع يتضاف للشاشة الرئيسية الأول (iOS 16.4+).
    if (isIOS()) {
      return { state: 'unsupported', needsInstall: true, unsupportedReason: 'ios-install' };
    }
    return { state: 'unsupported', needsInstall: false, unsupportedReason: secure ? 'browser' : 'browser' };
  }

  if (isIOS() && !isStandalone()) {
    return { state: 'unsupported', needsInstall: true, unsupportedReason: 'ios-install' };
  }

  return {
    state: Notification.permission as PushState,
    needsInstall: false,
    unsupportedReason: null,
  };
}

/** بيانات الطالب اللي بنفلتر بيها الإرسال: الفرقة والقسم. */
function profileTargets(): { year: string; department: string } {
  try {
    const raw = localStorage.getItem('dtu-student-profile-v1');
    if (raw) {
      const parsed = JSON.parse(raw) as { yearId?: string; deptId?: string };
      return {
        year: parsed.yearId || localStorage.getItem('dtu-student-year') || 'all',
        department: parsed.deptId || 'all',
      };
    }
  } catch {
    // بروفايل تالف: بنكمل بالقيم الافتراضية
  }
  return { year: localStorage.getItem('dtu-student-year') || 'all', department: 'all' };
}

const PUSH_OFF_KEY = 'dtu-push-off';

/** بيمسح صف الاشتراك القديم من قاعدة البيانات. من غير كده الصف الميت بيفضل
 *  محسوب في العدد اللي الأدمن بيشوفه، وكل إرسال بيرجع فاشل عليه. */
async function forgetSubscription(endpoint: string | null | undefined): Promise<void> {
  if (!endpoint) return;
  const supabase = await getSupabase();
  const { error } = await supabase.rpc('delete_push_subscription', { p_endpoint: endpoint });
  if (error) console.warn('push: deleting the old subscription row failed', error.message);
}

async function saveSubscription(sub: PushSubscription, year: string, department: string): Promise<void> {
  const supabase = await getSupabase();
  const json = sub.toJSON();
  const endpoint = json.endpoint;
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;
  if (!endpoint || !p256dh || !auth) return;

  const payload = {
    p_endpoint: endpoint,
    p_p256dh: p256dh,
    p_auth: auth,
    p_academic_year: year,
    p_department: department,
    p_user_agent: navigator.userAgent.slice(0, 250),
  };

  const { error } = await supabase.rpc('save_push_subscription_v2', payload);
  if (!error) return;

  // لو السكربت الجديد (docs/sql/push.sql) لسه ما اتشغّلش، بنرجع للنسخة
  // القديمة بدالة من غير القسم، عشان الاشتراك ما يضيعش في الفترة دي.
  const legacy = await supabase.rpc('save_push_subscription', {
    p_endpoint: payload.p_endpoint,
    p_p256dh: payload.p256dh,
    p_auth: payload.p_auth,
    p_academic_year: payload.p_academic_year,
    p_user_agent: payload.p_user_agent,
  });
  if (legacy.error) console.error('push: saving subscription failed', legacy.error.message);
}

/**
 * بيسجّل الجهاز للإشعارات. لازم يتنادى من ضغطة مستخدم (زرار)،
 * مش من useEffect، لأن iOS بيطلب الإيماءة دي.
 */
export async function subscribeToPushNotifications(
  academicYear?: string,
  department?: string
): Promise<NotificationPermission | 'unsupported'> {
  const status = pushStatus();
  if (status.state === 'unsupported') return 'unsupported';

  // بنجيب الـ registration قبل ما نطلب الإذن: بعد الإذن بنسجّل على طول
  // في نفس الإيماءة، وده اللي سفاري بيتوقعه.
  let registration: ServiceWorkerRegistration;
  try {
    registration = await navigator.serviceWorker.ready;
  } catch {
    return Notification.permission;
  }

  const permission =
    Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();

  if (permission !== 'granted') return permission;

  try {
    let subscription = await registration.pushManager.getSubscription();

    // اشتراك قديم بمفتاح قديم = ميت. بنلغيه ونسجّل واحد جديد.
    if (subscription && !sameKey(subscription.options?.applicationServerKey, VAPID_PUBLIC_KEY)) {
      const oldEndpoint = subscription.endpoint;
      await subscription.unsubscribe();
      await forgetSubscription(oldEndpoint);
      subscription = null;
    }

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }

    const targets = profileTargets();
    await saveSubscription(
      subscription,
      academicYear || targets.year,
      department || targets.department
    );
  } catch (err) {
    console.error('Failed to register push subscription:', err);
  }

  return permission;
}

/**
 * تجديد اشتراك الجهاز من غير أي ضغطة من الطالب. بيتنادى مرة كل فتح
 * للتطبيق، ومش بيطلب إذن أبداً: لو الإذن مش موجود بيرجع من غير ما يعمل حاجة
 * (الطلب لازم يجي من إيماءة مستخدم، ومش بنحاول نلف حول القاعدة دي).
 *
 * بيعالج حالتين:
 *   · اشتراك على الجهاز بمفتاح VAPID قديم → بيتلغى وبيتعمل واحد جديد،
 *     والصف القديم بيتمسح من الجدول عشان ما يفضلش محسوب في العدد.
 *   · إذن موجود ومفيش اشتراك (المتصفح مسحه، أو الطالب مسح بيانات الموقع)
 *     → بيتسجل من جديد.
 * اشتراك سليم مفتاحه مش مقروء من المتصفح بيتساب زي ما هو، لأن إعادة
 * التسجيل كل فتح بتعمل صفوف ميتة جديدة (وده اللي بيخلي عدد الأجهزة غلط).
 */
export async function refreshPushSubscription(): Promise<
  'renewed' | 'ok' | 'skipped' | 'failed'
> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'skipped';
  if (pushStatus().state !== 'granted') return 'skipped';
  if (localStorage.getItem(PUSH_OFF_KEY) === '1') return 'skipped';

  let registration: ServiceWorkerRegistration;
  try {
    registration = await navigator.serviceWorker.ready;
  } catch {
    return 'failed';
  }

  const targets = profileTargets();

  try {
    let subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      const key = subscription.options?.applicationServerKey;
      /* null = المتصفح مش بيقول المفتاح. في الحالة دي منقدرش نقرر إنه ميت،
         وإعادة التسجيل كل فتح بتخلق صف جديد وتسيب القديم. فبنسيبه. */
      if (key && !sameKey(key, VAPID_PUBLIC_KEY)) {
        const oldEndpoint = subscription.endpoint;
        await subscription.unsubscribe();
        await forgetSubscription(oldEndpoint);
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          // الكاست هنا بس عشان نوع Uint8Array في تعريفات المتصفح؛ القيمة نفسها
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
        });
        await saveSubscription(subscription, targets.year, targets.department);
        return 'renewed';
      }

      await saveSubscription(subscription, targets.year, targets.department);
      return 'ok';
    }

    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
    });
    await saveSubscription(subscription, targets.year, targets.department);
    return 'renewed';
  } catch (err) {
    // المتصفح رفض من غير إيماءة: مفيش حاجة نقدر نعملها من هنا، والزرار في
    // الإعدادات هو الطريق. مش بنزعّق للطالب ومش بنعيد المحاولة في حلقة.
    console.warn('push: auto refresh failed', err);
    return 'failed';
  }
}

/** بيلغي الاشتراك على الجهاز وبيشيل الصف من قاعدة البيانات. */
export async function unsubscribeFromPushNotifications(): Promise<void> {
  const supabase = await getSupabase();
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return;
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();
    await supabase.rpc('delete_push_subscription', { p_endpoint: endpoint });
  } catch (err) {
    console.error('Failed to unsubscribe from push:', err);
  }
}

/** إشعار محلي فوري (مش بوش): بيتعرض والمنصة مفتوحة، وبيفيد كتأكيد
 *  إن الإشعارات شغالة بعد ما الطالب يفعّلها. */
export async function showPlatformNotification(
  title: string,
  body: string,
  options?: { url?: string | null; id?: string }
): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  if (options?.id) {
    const notifiedKey = 'dtu-notified-ann-ids';
    try {
      const raw = sessionStorage.getItem(notifiedKey);
      const ids: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      if (ids.includes(options.id)) return;
      ids.push(options.id);
      sessionStorage.setItem(notifiedKey, JSON.stringify(ids.slice(-30)));
    } catch {
      // ignore storage errors
    }
  }

  const notifOptions: NotificationOptions = {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-mono-96.png',
    dir: 'rtl',
    lang: 'ar',
    tag: options?.id ? `dtu-ann-${options.id}` : `dtu-ann-${Date.now()}`,
    data: { url: options?.url || '/' },
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, notifOptions);
      return;
    }
    new Notification(title, notifOptions);
  } catch (err) {
    console.error('Notification error:', err);
  }
}
