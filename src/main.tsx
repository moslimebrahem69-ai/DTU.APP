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

/* اتجاه بصري للمراجعة بس: ?dir=a|b|c|d — من غير ما يغيّر أي حاجة تانية. */
const dir = new URLSearchParams(window.location.search).get('dir');
if (dir === 'a' || dir === 'b' || dir === 'c' || dir === 'd') {
  document.documentElement.setAttribute('data-direction', dir);
}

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

// Deferred Service Worker registration to prevent blocking initial render (Eliminates Workbox Latency)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const updateSW = registerSW({
      immediate: false,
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
    });
  });
}