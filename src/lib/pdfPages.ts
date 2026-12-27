import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/* أطول ضلع للصفحة بعد الرسم. نفس فكرة تصغير الصور، عشان الطلب يفضل
   تحت سقف 4.5MB على Hobby حتى مع ٣ صفحات. */
const MAX_EDGE = 1400;

export interface RenderedPages {
  pages: string[];
  total: number;
  first: number;
  last: number;
}

/* بنرسم صفحات الـPDF صور في المتصفح ونبعتها لموديل الرؤية.
   المسار ده بيقرا العربي والسكانر، بخلاف استخراج النص. */
export async function renderPdfPages(data: ArrayBuffer, startPage = 1, count = 3): Promise<RenderedPages> {
  const doc = await pdfjs.getDocument({ data, disableFontFace: true }).promise;
  try {
    const total = doc.numPages;
    const first = Math.min(Math.max(1, Math.floor(startPage) || 1), Math.max(1, total));
    const pages: string[] = [];

    for (let number = first; number < first + count && number <= total; number += 1) {
      const page = await doc.getPage(number);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(2, MAX_EDGE / Math.max(base.width, base.height));
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('no canvas');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: context, viewport }).promise;
      pages.push(canvas.toDataURL('image/jpeg', 0.8));
      page.cleanup();
    }

    return { pages, total, first, last: first + Math.max(0, pages.length - 1) };
  } finally {
    await doc.destroy();
  }
}
