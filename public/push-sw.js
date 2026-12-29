/* ── DTU · مستلم إشعارات الويب ─────────────────────────────────────────────
   الملف ده بيتحمّل جوه الـ service worker اللي Vite PWA بيولّده
   (vite.config.ts → workbox.importScripts). يعني أي تعديل هنا بيوصل
   للمستخدم من غير ما نلمس ملف الـ Workbox.

   ملاحظة عن الصوت: مفيش أي طريقة نحدد بيها نغمة مخصوصة من الويب.
   نظام التشغيل هو اللي بيشغّل الصوت، والمتصفح بيعرض الإشعار على قناة
   إشعارات الموقع، والطالب هو اللي بيختار نغمة القناة دي من إعدادات
   التليفون. الحقل silent معناه "صوت أو مفيش صوت" بس. */

const SUPABASE_URL = 'https://plludqwzpgzkrdbdpslb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DxlXuiO0PXSc32i5L5UMzA_SzeWmnGy';

/* لازم يطابق src/lib/vapid.ts بالحرف. الملف ده خام فمش بيقرأ من الباندل. */
const VAPID_PUBLIC_KEY =
  'BFfuXJS8BReC2gTLTyI2iiO1-WTBwjKlsa6Z5B9ZH8VzwdwNfeOChTvBRIjWuGRUr7BHqdmHs3OE04rJF0cSzXo';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = self.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function saveSubscription(subscription) {
  const json = subscription.toJSON();
  const body = {
    p_endpoint: json.endpoint,
    p_p256dh: json.keys && json.keys.p256dh,
    p_auth: json.keys && json.keys.auth,
    p_academic_year: null,
    p_department: null,
    p_user_agent: (self.navigator && self.navigator.userAgent ? self.navigator.userAgent : '').slice(0, 250),
  };

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/save_push_subscription_v2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify(body),
  });
  return res.ok;
}

self.addEventListener('push', (event) => {
  let payload = {
    title: 'DTU',
    body: 'في حاجة جديدة على المنصة',
    url: '/',
    tag: 'dtu-general',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text();
    }
  }

  const options = {
    body: payload.body,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-mono-96.png',
    dir: 'rtl',
    lang: 'ar',
    // الصوت: النظام هو اللي بيشغّله، إحنا بنقول "عايزين صوت" بس.
    silent: false,
    tag: payload.tag || `dtu-ann-${Date.now()}`,
    renotify: true,
    data: {
      url: payload.url || '/',
      type: payload.type || null,
    },
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  /* الرابط ممكن يكون برّه المنصة (ماتريال على Drive مثلاً). client.navigate
     بيتبني لجوه المنصة بس، فلو الرابط خارجي بنفتحه في تاب جديد بدل ما الضغطة
     تروح على الفاضي. */
  const raw = (event.notification.data && event.notification.data.url) || '/';
  let targetUrl = self.location.origin + '/';
  try {
    targetUrl = new URL(raw, self.location.origin).href;
  } catch {
    targetUrl = self.location.origin + '/';
  }
  const sameOrigin = new URL(targetUrl).origin === self.location.origin;

  event.waitUntil(
    (async () => {
      if (!sameOrigin) {
        if (self.clients.openWindow) await self.clients.openWindow(targetUrl);
        return;
      }

      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clientList) {
        if ('focus' in client) {
          if ('navigate' in client) {
            try {
              await client.navigate(targetUrl);
            } catch {
              // التاب اتحرك في مكانه؛ التركيز لوحده كفاية
            }
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
      return undefined;
    })()
  );
});

/* المتصفح بيسقط الاشتراك القديم أحياناً (تحديث أو إعادة تثبيت). بنعمل
   اشتراك جديد على طول ونحفظه، وإلا الطالب بيبقى مسجّل عندنا ببصمة ميتة. */
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const subscription = await self.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
        await saveSubscription(subscription);
      } catch (err) {
        // مفيش حاجة نقدر نعملها من غير إيماءة مستخدم
      }
    })()
  );
});
