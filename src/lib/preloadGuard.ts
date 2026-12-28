/* ديبلوي جديد بينزل بأسماء ملفات جديدة (hash) في الـchunks. الصفحة اللي فاضلة
   مفتوحة من الديبلوي القديم لما تحاول تفتح صفحة تانية بتطلب ملف مش موجود على
   السيرفر، فالتنقل بيقع برسالة «Failed to fetch dynamically imported module».

   هنا بنعمل ريفريش واحد بس عشان الصفحة تجيب الـindex والـchunks الجديدة:
   - بس لو الخطأ فعلاً خطأ تحميل ملف (مش أي خطأ تاني في التطبيق).
   - مرة واحدة في الجلسة، وبفاصل ٣٠ ثانية على الأقل، عشان لو الملف نفسه بايظ
     فعلاً مايبقاش فيه لوب ريفريش. */

const KEY = 'dtu-chunk-reload-at';
const MIN_GAP_MS = 30_000;

const CHUNK_ERROR =
  /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|outdated optimize dep/i;

function readLast(): number {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

function writeLast(at: number) {
  try {
    sessionStorage.setItem(KEY, String(at));
  } catch {
    /* التخزين مقفول (تصفح خاص مثلاً): بنسيبها، والريفريش بيحصل مرة واحدة */
  }
}

export function installPreloadGuard() {
  if (typeof window === 'undefined') return;

  window.addEventListener('vite:preloadError', (event) => {
    const payload = (event as Event & { payload?: unknown }).payload;
    const message = payload instanceof Error ? payload.message : String(payload ?? '');
    if (!CHUNK_ERROR.test(message)) return;

    const now = Date.now();
    const last = readLast();
    if (last && now - last < MIN_GAP_MS) return;

    writeLast(now);
    event.preventDefault();
    window.location.reload();
  });
}
