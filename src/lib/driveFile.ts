/* ── ملفات درايف كأنها ملفات عندنا ─────────────────────────────────────────
   كل ماتريال المادة في درايف، ولحد دلوقتي كل ملف كان بيفتح تاب جديد على
   Google. عشان الملف يتفتح جوه التطبيق ويتحفظ على الجهاز، محتاجين بايتاته:
   رابط التحميل المباشر بيرجّع CORS مفتوح (access-control-allow-origin: *)
   وطول الملف في الهيدر، فبنستخدمه هو نفسه في العرض والتنزيل والحفظ. */

const ID_RE = /(?:\/file\/d\/|\/d\/|[?&]id=)([A-Za-z0-9_-]{10,80})/;

export function driveFileId(url: string): string | null {
  if (!url) return null;
  const match = ID_RE.exec(url);
  return match ? match[1] : null;
}

export function isDriveLink(url: string): boolean {
  return /drive\.(?:usercontent\.)?google\.com/i.test(url || '');
}

/** بايتات الملف بتمر من دالتنا، مش من درايف مباشرة: درايف مش بيرجّع
 *  هيدر CORS على كل رد، والمتصفح بيرفض يقرا الملف. من عندنا نفس الأصل،
 *  فالعرض جوه التطبيق والحفظ على الجهاز بيشتغلوا. */
export function driveDownloadUrl(fileId: string): string {
  return `/api/drive-file?id=${encodeURIComponent(fileId)}`;
}

const SIZE_KEY = 'dtu-file-size-v1';
const SIZE_TTL = 7 * 24 * 60 * 60 * 1000;

type SizeRow = { size: number; at: number };

function readSizes(): Record<string, SizeRow> {
  try {
    const raw = localStorage.getItem(SIZE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SizeRow>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeSizes(all: Record<string, SizeRow>) {
  try {
    const rows = Object.entries(all)
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, 400);
    localStorage.setItem(SIZE_KEY, JSON.stringify(Object.fromEntries(rows)));
  } catch {
    /* التخزين ممتلئ: الحجم هيتقرا تاني بعدين */
  }
}

export function cachedSize(url: string): number {
  const row = readSizes()[url];
  if (!row) return 0;
  if (Date.now() - row.at > SIZE_TTL) return 0;
  return row.size || 0;
}

/** أحجام مجموعة ملفات في طلب واحد (الدالة بتسأل درايف عنهم بالتوازي). */
export async function fileSizes(fileIds: string[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  const missing: string[] = [];
  for (const id of fileIds) {
    const size = cachedSize(driveDownloadUrl(id));
    if (size) out[id] = size;
    else missing.push(id);
  }
  const chunks: string[][] = [];
  for (let i = 0; i < missing.length; i += 20) chunks.push(missing.slice(i, i + 20));

  for (const chunk of chunks) {
    try {
      const res = await fetch(`/api/drive-file?sizes=${chunk.map(encodeURIComponent).join(',')}`);
      if (!res.ok) continue;
      const body = (await res.json()) as { sizes?: Record<string, number> };
      const all = readSizes();
      for (const [id, size] of Object.entries(body.sizes || {})) {
        if (!size) continue;
        out[id] = size;
        all[driveDownloadUrl(id)] = { size, at: Date.now() };
      }
      writeSizes(all);
    } catch {
      /* الشبكة وقعت: الأحجام هتظهر بعدين */
    }
  }
  return out;
}

/** حجم الملف من هيدر التحميل. صفر معناها «مش عارفين»، مش «فاضي». */
export async function fileSize(url: string): Promise<number> {
  const known = cachedSize(url);
  if (known) return known;
  try {
    const res = await fetch(url, { method: 'HEAD', mode: 'cors', credentials: 'omit' });
    if (!res.ok) return 0;
    const type = res.headers.get('content-type') || '';
    /* لو رجع HTML يبقى دي صفحة تحذير مش الملف نفسه */
    if (/text\/html/i.test(type)) return 0;
    const size = Number(res.headers.get('content-length') || 0);
    if (!size || !Number.isFinite(size)) return 0;
    const all = readSizes();
    all[url] = { size, at: Date.now() };
    writeSizes(all);
    return size;
  } catch {
    return 0;
  }
}

/** تنفيذ مهام كتير بحد أقصى متوازي، عشان ما نفتحش عشرين طلب مرة واحدة. */
export async function pool<T>(items: T[], limit: number, run: (item: T) => Promise<void>): Promise<void> {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (;;) {
      const index = cursor++;
      if (index >= items.length) return;
      await run(items[index]);
    }
  });
  await Promise.all(workers);
}
