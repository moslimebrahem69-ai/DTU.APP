/* ── البيئة اللي التطبيق شغال فيها ─────────────────────────────────────
   الفرق بين متصفح عادي والـ WebView اللي جوه تطبيق أندرويد مهم هنا:
   التنزيل في الـ WebView محتاج جسر أصلي، والكاش والـ SW شغالين في الاتنين. */

/** جوه تطبيق أندرويد؟ الـ WebView بيحط «; wv» في الـ UA، كروم مش بيحطها. */
export function isAndroidWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /; wv\)/i.test(navigator.userAgent) || Boolean(nativeBridge());
}

/** الجسر الأصلي للتنزيل، لو النسخة المثبتة فيها. */
export function nativeBridge(): { saveFile?: (name: string, base64: string) => boolean } | undefined {
  return (window as unknown as { AndroidDownloader?: { saveFile?: (name: string, base64: string) => boolean } })
    .AndroidDownloader;
}

export function canSaveToDevice(): boolean {
  return Boolean(nativeBridge()?.saveFile);
}

/** لينك فولدر درايف: مش ملف، فمينفعش يتخزن ولا يتنزّل. */
export function isFolderLink(url: string): boolean {
  return /drive\.google\.com\/(?:drive\/)?folders\//i.test(url) || /drive\.google\.com\/drive\/u\//i.test(url);
}

/** الملف اللي نقدر نحتفظ ببياناته على الجهاز. */
export function isCacheable(url: string): boolean {
  if (!url || isFolderLink(url)) return false;
  if (/youtube\.com|youtu\.be/i.test(url)) return false;
  /* ملفات درايف بترجّع CORS مفتوح، فبتتحفظ وتتفتح زي ملفات التخزين بالظبط */
  return /supabase\.co\/storage/i.test(url) || /drive\.(?:usercontent\.)?google\.com/i.test(url) || url.startsWith('/');
}

export function isPdf(url: string): boolean {
  return /\.pdf(\?|$)/i.test(url) || /supabase\.co\/storage.*\.pdf/i.test(url);
}

export function fileNameFromUrl(url: string, fallback: string): string {
  try {
    const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || '');
    if (name && /\.[a-z0-9]{2,5}$/i.test(name)) return name;
  } catch {
    /* رابط غريب: بنرجع للعنوان */
  }
  return `${fallback.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'material'}.pdf`;
}
