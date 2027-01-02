/* ── حفظ الماتريال على الجهاز ──────────────────────────────────────────
   الكاش ده بتاعنا إحنا (Cache Storage باسم ثابت)، مش بتاع الـ service worker،
   عشان يفضل موجود بعد أي تحديث للتطبيق. الفايدة: الطالب يحمّل الملف مرة،
   وبعدها يفتحه وينزّله من غير نت خالص. */

const CACHE = 'dtu-materials-v1';

export function cacheSupported(): boolean {
  return typeof caches !== 'undefined';
}

async function openCache(): Promise<Cache> {
  return caches.open(CACHE);
}

export async function isSaved(url: string): Promise<boolean> {
  if (!cacheSupported()) return false;
  try {
    const cache = await openCache();
    return Boolean(await cache.match(url));
  } catch {
    return false;
  }
}

export async function savedSize(url: string): Promise<number> {
  if (!cacheSupported()) return 0;
  try {
    const cache = await openCache();
    const hit = await cache.match(url);
    if (!hit) return 0;
    const blob = await hit.blob();
    return blob.size;
  } catch {
    return 0;
  }
}

/** بينزّل الملف ويحفظه، وبيرجّع حجمه بالبايت. */
export async function saveMaterial(
  url: string,
  onProgress?: (received: number, total: number) => void,
): Promise<number> {
  if (!cacheSupported()) throw new Error('unsupported');
  const cache = await openCache();
  const already = await cache.match(url);
  if (already) return (await already.blob()).size;

  const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (!res.ok) throw new Error(`http ${res.status}`);

  const total = Number(res.headers.get('content-length') || 0);
  let blob: Blob;

  if (res.body && onProgress) {
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        onProgress(received, total);
      }
    }
    blob = new Blob(chunks as BlobPart[], { type: res.headers.get('content-type') || 'application/pdf' });
  } else {
    blob = await res.blob();
    onProgress?.(blob.size, blob.size);
  }

  await cache.put(
    url,
    new Response(blob, {
      headers: {
        'Content-Type': blob.type || 'application/pdf',
        'X-Saved-At': String(Date.now()),
      },
    }),
  );
  return blob.size;
}

/* أكتر حجم بنحفظه تلقائي لما الطالب يفتح ملف: الملفات الكبيرة جدًا
   بتتفتح من الشبكة كل مرة بدل ما ناكل مساحة الجهاز من غير ما يطلب. */
const AUTO_SAVE_LIMIT = 30 * 1024 * 1024;

/** بنحفظ بايتات ملف اتفتح للتو (مش الطالب اللي طلب) عشان يفتح تاني من غير
 *  نت. لو مقدرناش، بنرجّع false والملف بيفتح عادي من الشبكة. */
export async function rememberMaterial(url: string, blob: Blob): Promise<boolean> {
  if (!cacheSupported() || !url || !blob || blob.size === 0) return false;
  if (blob.size > AUTO_SAVE_LIMIT) return false;
  /* قبل ما نحفظ: بنطلب من المتصفح ميمسحش الكاش لما مساحة الجهاز تضيق،
     زي ما بنعمل بالظبط في الحفظ اليدوي. */
  await askPersistentStorage();
  try {
    const cache = await openCache();
    if (await cache.match(url)) return true;
    await cache.put(
      url,
      new Response(blob, {
        headers: {
          'Content-Type': blob.type || 'application/pdf',
          'X-Saved-At': String(Date.now()),
        },
      }),
    );
    return true;
  } catch {
    return false;
  }
}

export async function removeMaterial(url: string): Promise<void> {
  if (!cacheSupported()) return;
  const cache = await openCache();
  await cache.delete(url);
}

/** بايتات الملف من الكاش (أو من الشبكة لو مش محفوظ). */
export async function materialBytes(url: string): Promise<{ blob: Blob; fromCache: boolean } | null> {
  if (cacheSupported()) {
    const cache = await openCache();
    const hit = await cache.match(url);
    if (hit) return { blob: await hit.blob(), fromCache: true };
  }
  try {
    const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!res.ok) return null;
    return { blob: await res.blob(), fromCache: false };
  } catch {
    return null;
  }
}

export async function savedBytesTotal(): Promise<number> {
  if (!cacheSupported()) return 0;
  try {
    const cache = await openCache();
    const keys = await cache.keys();
    let total = 0;
    for (const key of keys) {
      const hit = await cache.match(key);
      if (hit) total += (await hit.blob()).size;
    }
    return total;
  } catch {
    return 0;
  }
}

/** نخلي المتصفح يحتفظ بالكاش وميمسحوش لو المساحة ضاقت. */
export async function askPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch {
    /* مش مشكلة: الكاش شغال حتى لو مش دائم */
  }
}

/** المساحة الكبيرة بالجيجا، والصغيرة بالميجا — للسلاسل زي «2.1 ج.ب». */
export function formatSpace(bytes: number): string {
  if (!bytes) return '0';
  const gb = bytes / (1024 * 1024 * 1024);
  if (gb >= 1) {
    return `${new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 }).format(gb)} ج.ب`;
  }
  return formatBytes(bytes);
}

/** بعد أي حفظ أو مسح: نخلي سطر المساحة يعرف يتحدّث. */
export function announceSavedChange(): void {
  try {
    window.dispatchEvent(new Event('dtu-saved-changed'));
  } catch {
    /* مفيش مشكلة: السطر هيتحدّث في أول تحميل */
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '0';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 }).format(mb)} م.ب`;
  const kb = bytes / 1024;
  return `${new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(kb)} ك.ب`;
}
