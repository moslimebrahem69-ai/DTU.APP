import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/* بنستخرج نص الـPDF في المتصفح، فالملف نفسه ما بيطلعش من جهاز الطالب.
   الموديل بيشوف النص بس. */
export async function extractPdfText(data: ArrayBuffer, maxPages = 20, maxChars = 15000): Promise<string> {
  const doc = await pdfjs.getDocument({ data, disableFontFace: true }).promise;
  const pages = Math.min(doc.numPages, maxPages);
  const parts: string[] = [];

  for (let index = 1; index <= pages; index += 1) {
    const page = await doc.getPage(index);
    const content = await page.getTextContent();
    const line = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (line) parts.push(line);
    page.cleanup();
    if (parts.join('\n').length > maxChars) break;
  }

  await doc.destroy();
  return parts.join('\n').slice(0, maxChars);
}
