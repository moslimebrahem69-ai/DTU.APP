/* ── DTU · النسخة الجديدة توصل للطالب على طول ──────────────────────────────
   الـservice worker اللي Vite PWA بيولّده فيه skipWaiting + clientsClaim،
   يعني الـworker الجديد بياخد التحكم في الصفحة المفتوحة فورًا. بس الصفحة
   نفسها بتفضل شغالة على الـJS القديم اللي اتحمّل قبل كده لحد ما تتعمللها
   reload — فالطالب يفتح التطبيق بعد نشر جديد، ياخد index.html القديم من
   الكاش، ويشوف بندل قديم. الملف ده بيعمل الـreload ده لوحده أول ما الـworker
   الجديد يتفعّل، فالنشرة بتوصل من أول فتحة.

   استثناء واحد: صفحة الكويز التفاعلي — مابنعملش reload في نص امتحان عشان
   ما نضيّعش إجابات الطالب. */

const SKIP_PATHS = ['/exams/quiz'];

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const windows = await self.clients.matchAll({ type: 'window' });
        await Promise.all(
          windows.map(async (client) => {
            const url = client.url || '';
            if (!url.startsWith(self.location.origin)) return;
            if (SKIP_PATHS.some((path) => url.includes(path))) return;
            try {
              await client.navigate(url);
            } catch {
              /* الصفحة اتقفلت في النص — مفيش حاجة نعملها */
            }
          })
        );
      } catch {
        /* لو فشل، التحديث هيوصل مع الفتحة الجاية زي الأول */
      }
    })()
  );
});
