import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { registerSW } from 'virtual:pwa-register';
import { OfflineNotifier } from './components/Common/OfflineNotifier';
import './index.css';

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
  });
}