/* قراءة المرفقات في المتصفح: الصورة بتتصغر، والـPDF بيتقرا نص، والتكست بيتقرا زي ما هو.
   الملف الخام ما بيتبعتش للسيرفر؛ الصورة المصغّرة والنص بس. */

export type FileKind = 'image' | 'pdf' | 'text' | 'office' | 'other';

export function classifyFile(file: File): FileKind {
  const name = file.name.toLowerCase();
  if (file.type.startsWith('image/')) return 'image';
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (file.type.startsWith('text/') || /\.(txt|md|csv)$/.test(name)) return 'text';
  if (/\.(doc|docx|ppt|pptx|xls|xlsx)$/.test(name) || /officedocument|msword|ms-powerpoint|ms-excel/.test(file.type)) return 'office';
  return 'other';
}

/* أطول ضلع 1600px وJPEG 0.8: الصورة بتبقى في حدود 300–600KB، فسقف الطلب
   (4.5MB على Hobby، وbase64 بيزوّد التلت) ما يتعداش. */
const MAX_EDGE = 1600;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('read failed'));
    reader.readAsDataURL(file);
  });
}

export async function imageToDataUrl(file: File): Promise<string> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('no canvas');
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    const jpeg = canvas.toDataURL('image/jpeg', 0.8);
    return jpeg.length > 3000000 ? canvas.toDataURL('image/jpeg', 0.6) : jpeg;
  } catch {
    /* صيغة مش بتتفك في المتصفح (HEIC مثلًا): بنبعتها زي ما هي لو مقاسها يسمح */
    const raw = await readAsDataUrl(file);
    if (raw.length > 3800000) throw new Error('too large');
    return raw;
  }
}

/* الـPDF بيتقرا صور صفحات، مش نص: العربي في الـPDF بيطلع مقلوب أو مش واضح
   لما يتستخرج نص، والسكانر ما بيديش نص أصلًا. */
export const MAX_PAGES_PER_REQUEST = 2;

export async function pdfToPageImages(file: File, startPage = 1, count = MAX_PAGES_PER_REQUEST) {
  const data = await file.arrayBuffer();
  /* التحميل متأخر: مكتبة الـPDF ما بتدخلش أول تحميل للصفحة */
  const { renderPdfPages } = await import('./pdfPages');
  return renderPdfPages(data, startPage, count);
}

export async function readTextFile(file: File, maxChars = 15000): Promise<string> {
  const text = await file.text();
  return text.slice(0, maxChars);
}
