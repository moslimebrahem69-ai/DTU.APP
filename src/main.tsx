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

/* شاشة الفتح بتقفل لما فيه شاشة حقيقية تحت: بنستنى #root يبقى فيه عنصر
   مرسوم، وبعدها فریمين (commit + paint)، وبعد كده بنقول للماركة تطلع.
   لو التطبيق اتأخر، السقف اللي في index.html بيفتحها برضه — الشاشة عمرها
   ما تعلق. */
function signalSplashReady() {
  const host = document.getElementById('root');
  let sent = false;
  const fire = () => {
    if (sent) return;
    sent = true;
    window.dispatchEvent(new Event('dtu:ready'));
  };
  const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(fire));
  const hasContent = () => Boolean(host && host.childElementCount > 0);

  requestAnimationFrame(() => {
    if (hasContent()) {
      afterPaint();
      return;
    }
    if (!host) {
      fire();
      return;
    }
    const observer = new MutationObserver(() => {
      if (!hasContent()) return;
      observer.disconnect();
      afterPaint();
    });
    observer.observe(host, { childList: true });
  });
}

signalSplashReady();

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
const paperOpen = () => Boolean(document.querySelector('[data-exam-player]'));

if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;

  /* نسخة جديدة خدت التحكم. لو فيه ورقة امتحان مفتوحة، مفيش reload دلوقتي:
     بنسجّل إن فيه تحديث مستني، وبيتطبق أول ما الورقة تتقفل. */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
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
    /* الـworker بيجهّز ٧ ميجا مقدماً. لو نزّلهم مع أول رسم على شبكة موبايل
       بطيئة، بياخد البرستة من التحميل نفسه والصفحة بتتعلّق. بنستنى أول
       لحظة فاضية بعد ما الصفحة تخلص، وبعدها نسجّله. */
    const start = () => {
    const updateSW = registerSW({
      immediate: true,
      // نسخة جديدة نزلت: بنطبّقها بدل ما الصفحة تفضل شغالة على بندل قديم
      // لحد ما حد يعمل هارد ريفريش. بنستنى لحظة آمنة، ومش بنقطع امتحان مفتوح.
      onNeedRefresh() {
        const apply = () => {
          /* ورقة مفتوحة: التحديث يستنى لما تقفل. */
          if (document.querySelector('[data-exam-player]')) {
            try {
              sessionStorage.setItem(PENDING_UPDATE_KEY, '1');
            } catch {
              /* مش مشكلة */
            }
            return;
          }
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
    };
    /* requestIdleCallback مش موجودة في كل المتصفحات: بنرجع لـtimeout. */
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
    if (idle) idle(start, { timeout: 4000 });
    else window.setTimeout(start, 2500);
  });
}