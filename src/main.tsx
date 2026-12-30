import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { registerSW } from 'virtual:pwa-register';
import { OfflineNotifier } from './components/Common/OfflineNotifier';
import { installPreloadGuard } from './lib/preloadGuard';
import './index.css';
import './directions.css';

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
if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    if (document.querySelector('[data-exam-player]')) return;
    reloading = true;
    window.location.reload();
  });
}

// Deferred Service Worker registration to prevent blocking initial render (Eliminates Workbox Latency)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const updateSW = registerSW({
      immediate: true,
      // نسخة جديدة نزلت: بنطبّقها بدل ما الصفحة تفضل شغالة على بندل قديم
      // لحد ما حد يعمل هارد ريفريش. بنستنى لحظة آمنة، ومش بنقطع امتحان مفتوح.
      onNeedRefresh() {
        const apply = () => {
          if (document.querySelector('[data-exam-player]')) return;
          void updateSW(true);
        };
        if (document.visibilityState === 'visible') {
          window.setTimeout(apply, 1200);
        } else {
          document.addEventListener('visibilitychange', function once() {
            if (document.visibilityState === 'visible') {
              document.removeEventListener('visibilitychange', once);
              apply();
            }
          });
        }
      },
      onOfflineReady() {},
    });

    /* التطبيق المثبّت ممكن يفضل مفتوح أيام من غير تنقّل، وساعتها مفيش
       فحص لتحديث الـservice worker: الطالب يقعد على بندل قديم. بنفحص لما
       يرجع للتطبيق — ومن غير ما نقاطع امتحان مفتوح. */
    void navigator.serviceWorker.ready.then((registration) => {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        if (document.querySelector('[data-exam-player]')) return;
        void registration.update();
      });
      /* التطبيق المثبّت ممكن يفضل مفتوح ساعات من غير ما يترجعله، ومفيش
         تنقّل يعني مفيش فحص. كل ربع ساعة بنسأل لو فيه نسخة جديدة. */
      window.setInterval(() => {
        if (document.visibilityState !== 'visible') return;
        if (document.querySelector('[data-exam-player]')) return;
        void registration.update();
      }, 15 * 60 * 1000);
    });
  });
}