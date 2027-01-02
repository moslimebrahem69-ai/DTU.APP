import './lib/numbers';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { registerSW } from 'virtual:pwa-register';
import { OfflineNotifier } from './components/Common/OfflineNotifier';
import { installPreloadGuard } from './lib/preloadGuard';
import { installNumberRule } from './lib/numbers';
import './index.css';
import './directions.css';

// قاعدة الأرقام: كل رقم في التطبيق بأرقام إنجليزي، قبل أي رسم.
installNumberRule();

// ديبلوي جديد شال chunk قديم؟ ريفريش واحد بدل ما التنقل يقع.
installPreloadGuard();

/* الهوية البصرية النهائية: اتجاه «مدار» (د) — كحلي + ذهبي، من غير مفتاح
   تجربة في الرابط. الطبقة نفسها (directions.css) فيها الاتجاه ده بس. */
document.documentElement.setAttribute('data-direction', 'd');

// Optimize React rendering
const rootElement = document.getElementById('root')!;
const root = ReactDOM.createRoot(rootElement);

// Render application immediately
root.render(
  <React.StrictMode>
    <OfflineNotifier />
    <App />
  </React.StrictMode>
);



/* عقد التحديث: كل نشرة جديدة لازم توصل للطالب من غير ما يعمل حاجة.
   1) الـservice worker بيتسجّل بدري (immediate) وبيسأل عن تحديث كل ربع ساعة
      ولما الطالب يرجع للتطبيق.
   2) الـworker الجديد بيعمل skipWaiting + clientsClaim، و public/sw-refresh.js
      بيعمل reload للصفحات المفتوحة أول ما يتفعّل (ما عدا صفحة الكويز).
   3) index.html بتيجي من الشبكة الأول (NetworkFirst)، فمفيش قشرة قديمة.
   لو غيّرت أي حاجة في السلسلة دي، اختبرها بنشرة حقيقية قبل ما تسيبها. */
/* صفحة مفتوحة والـworker الجديد خد التحكم؟ reload مرة واحدة عشان النسخة
   الجديدة تظهر من غير ما الطالب يعمل أي حاجة. مش بنعملها في أول زيارة
   (مفيش worker قديم أصلاً) ولا وسط امتحان مفتوح. */
const PENDING_UPDATE_KEY = 'dtu-update-pending';

/* شريط التحديث: صغير، فوق، بيتقفل، وما بيغطيش أي زرار ولا بيمنع أي حاجة. */
function showUpdateBar(onUpdate: () => void) {
  if (typeof document === 'undefined') return;
  if (document.getElementById('dtu-update-bar')) return;
  const bar = document.createElement('div');
  bar.id = 'dtu-update-bar';
  bar.setAttribute('role', 'status');
  bar.dir = 'rtl';
  bar.style.cssText = [
    'position:fixed', 'inset-inline:0', 'top:0', 'z-index:80',
    'display:flex', 'align-items:center', 'gap:8px',
    'padding:calc(6px + env(safe-area-inset-top)) 12px 6px',
    'background:var(--brand-tint, #eef2ff)', 'border-bottom:1px solid var(--brand-hair, #c7d2fe)',
    'font:600 12px/1.4 system-ui, sans-serif', 'color:var(--ink, #111827)',
  ].join(';');
  const text = document.createElement('span');
  text.style.cssText = 'flex:1;min-width:0';
  text.textContent = 'فيه نسخة جديدة من التطبيق.';
  const go = document.createElement('button');
  go.type = 'button';
  go.textContent = 'حدّث';
  go.style.cssText = 'height:28px;padding:0 12px;border:0;border-radius:8px;background:var(--brand,#1e3a8a);color:#fff;font-weight:700;cursor:pointer';
  go.onclick = () => {
    bar.remove();
    onUpdate();
  };
  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('aria-label', 'إغلاق');
  close.textContent = '✕';
  close.style.cssText = 'height:28px;width:28px;border:0;border-radius:8px;background:transparent;color:inherit;cursor:pointer';
  close.onclick = () => bar.remove();
  bar.append(text, go, close);
  document.body.appendChild(bar);
}

/* فحص التحديث بيسأل الشبكة عن sw.js. لو النت وقع أو السيرفر رجّع خطأ،
   الـpromise بيترفض، والرفض من غير catch بيتسجل في لوج الأخطاء كأن التطبيق
   بايظ. بنفحص بس وإحنا متصلين، وبنمسك أي رفض. */
function safeUpdate(registration: ServiceWorkerRegistration | null | undefined) {
  if (!registration) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  void registration.update().catch(() => null);
}
const paperOpen = () => Boolean(document.querySelector('[data-exam-player]'));

if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);

  /* فحص التحديث من أول ثانية: الـworker الجديد بياخد التحكم على طول
     (skipWaiting + clientsClaim)، وساعتها الصفحة بتعمل reload مرة واحدة
     فالإصدار الجديد بيشتغل من أول فتحة، مش من تانية. الفحص نفسه بيجيب
     sw.js بس (ملف صغير)، مش البرستة. */
  void navigator.serviceWorker
    .getRegistration()
    .then((registration) => safeUpdate(registration))
    .catch(() => null);
  let reloading = false;

  /* نسخة جديدة خدت التحكم. لو فيه ورقة امتحان مفتوحة، مفيش reload دلوقتي:
     بنسجّل إن فيه تحديث مستني، وبيتطبق أول ما الورقة تتقفل. */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    /* أول زيارة: مفيش worker قديم، فالـcontroller بيتحط لأول مرة — ده مش
       تحديث، ومفيش سبب لعمل reload. */
    if (!hadController || reloading) return;
    /* مرة واحدة في الجلسة، عشان ما يحصلش reload loop. */
    try {
      if (sessionStorage.getItem('dtu-sw-reloaded') === '1') return;
      sessionStorage.setItem('dtu-sw-reloaded', '1');
    } catch {
      /* التخزين مقفول: بنعمل reload مرة واحدة في الصفحة دي بس */
    }
    if (paperOpen()) {
      try {
        sessionStorage.setItem(PENDING_UPDATE_KEY, '1');
      } catch {
        /* التخزين مقفول: التحديث هيتطبق في أول فتحة جديدة */
      }
      return;
    }
    reloading = true;
    window.location.reload();
  });

  /* الورقة اتقفلت: التحديث المستني بيتطبق هنا، مش في نص الامتحان. */
  window.addEventListener('dtu-exam-closed', () => {
    let pending = false;
    try {
      pending = sessionStorage.getItem(PENDING_UPDATE_KEY) === '1';
    } catch {
      pending = false;
    }
    if (!pending || reloading) return;
    window.setTimeout(() => {
      if (paperOpen() || reloading) return;
      try {
        sessionStorage.removeItem(PENDING_UPDATE_KEY);
      } catch {
        /* مش مشكلة */
      }
      reloading = true;
      window.location.reload();
    }, 500);
  });

  /* صفحة مش ورقة امتحان: أي علامة تحديث قديمة اتطبقت خلاص، مالهاش لازمة. */
  if (!paperOpen()) {
    try {
      sessionStorage.removeItem(PENDING_UPDATE_KEY);
    } catch {
      /* مش مشكلة */
    }
  }
}

// Deferred Service Worker registration to prevent blocking initial render (Eliminates Workbox Latency)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    /* الـworker بيجهّز 7 ميجا مقدماً. لو نزّلهم مع أول رسم على شبكة موبايل
       بطيئة، بياخد البرستة من التحميل نفسه والصفحة بتتعلّق. بنستنى أول
       لحظة فاضية بعد ما الصفحة تخلص، وبعدها نسجّله. */
    const start = () => {
    const updateSW = registerSW({
      immediate: true,
      // نسخة جديدة نزلت: بنطبّقها بدل ما الصفحة تفضل شغالة على بندل قديم
      // لحد ما حد يعمل هارد ريفريش. بنستنى لحظة آمنة، ومش بنقطع امتحان مفتوح.
      onNeedRefresh() {
        /* نسخة جديدة موجودة؟ بنقولها في شريط صغير فوق، والصفحة اللي الطالب
           فيها بتكمل شغالة على النسخة اللي معاها. مفيش reload من عندنا
           ومفيش شاشة فاضية: هو اللي يدوس «حدّث» وقت ما يحب. */
        showUpdateBar(() => void updateSW(true));
      },
      onOfflineReady() {},
    });

    /* مخرج طوارئ للعميل المثبّت اللي عنده قشرة قديمة: يمسح الكاشات، يفعّل
       الـworker الجديد فورًا، وبعدها الصفحة تعمل reload على النسخة الحالية.
       ده اللي بيطلّع أي حد عالق على بندل قديم من غير ما يعمل حاجة. */
    (window as unknown as { __dtuForceUpdate?: () => Promise<void> }).__dtuForceUpdate = async () => {
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((key) => caches.delete(key)));
        }
      } catch {
        /* الكاش مقفول: بنكمل */
      }
      try {
        await updateSW(true);
      } catch {
        /* الـworker مش متاح: الريفريش لوحده كفاية */
      }
      window.location.reload();
    };

    /* التطبيق المثبّت ممكن يفضل مفتوح أيام من غير تنقّل، وساعتها مفيش
       فحص لتحديث الـservice worker: الطالب يقعد على بندل قديم. بنفحص لما
       يرجع للتطبيق — ومن غير ما نقاطع امتحان مفتوح. */
    void navigator.serviceWorker.ready.catch(() => null).then((registration) => {
      if (!registration) return;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        if (document.querySelector('[data-exam-player]')) return;
        safeUpdate(registration);
      });
      /* التطبيق المثبّت ممكن يفضل مفتوح ساعات من غير ما يترجعله، ومفيش
         تنقّل يعني مفيش فحص. كل ربع ساعة بنسأل لو فيه نسخة جديدة. */
      window.setInterval(() => {
        if (document.visibilityState !== 'visible') return;
        if (document.querySelector('[data-exam-player]')) return;
        safeUpdate(registration);
      }, 15 * 60 * 1000);
    });
    };
    /* requestIdleCallback مش موجودة في كل المتصفحات: بنرجع لـtimeout. */
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
    if (idle) idle(start, { timeout: 4000 });
    else window.setTimeout(start, 2500);
  });
}