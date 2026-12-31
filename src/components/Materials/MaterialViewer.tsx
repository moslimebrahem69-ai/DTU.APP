import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ArrowRight, Download, Loader2, AlertCircle, FileText } from 'lucide-react';
import { announceSavedChange, isSaved, materialBytes, rememberMaterial } from '../../lib/materialCache';
import { isCacheable, isPdf } from '../../lib/platform';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

type Status = 'loading' | 'ready' | 'error';
type BlobKind = 'video' | 'image' | 'other';

function kindOf(blob: Blob, name?: string): BlobKind {
  const type = (blob.type || '').toLowerCase();
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('image/')) return 'image';
  if (/\.(mp4|webm|mov|mkv)(\?|$)/i.test(name || '')) return 'video';
  if (/\.(jpg|jpeg|png|webp|gif|svg)(\?|$)/i.test(name || '')) return 'image';
  return 'other';
}

/**
 * عارض الماتريال جوه التطبيق.
 * PDF بيترسم على canvas بـ pdf.js لأن WebView أندرويد مش بيعرض PDF في إطار،
 * والبايتات بتيجي من الكاش الأول — فالملف المحفوظ بيفتح من غير نت.
 */
export function MaterialViewer({
  url,
  title,
  name,
  onClose,
  onDownload,
}: {
  url: string;
  title: string;
  /** اسم الملف الحقيقي: ملفات درايف بتيجي من رابط تحميل مفيهوش امتداد. */
  name?: string;
  onClose: () => void;
  onDownload: () => void;
}) {
  const [status, setStatus] = useState<Status>('loading');
  const [pages, setPages] = useState(0);
  const [fromCache, setFromCache] = useState(false);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [blobKind, setBlobKind] = useState<BlobKind>('other');
  const [pdfDoc, setPdfDoc] = useState<pdfjs.PDFDocumentProxy | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let createdUrl: string | null = null;

    (async () => {
      setStatus('loading');
      const cached = await isSaved(url);
      const got = await materialBytes(url);
      if (cancelled) return;
      if (!got) {
        setStatus('error');
        return;
      }
      setFromCache(cached || got.fromCache);

      /* الملف اللي اتفتح مرة بيفتح من غير نت بعد كده: بنحفظ بايتاته في كاش
         التطبيق أول ما تيجي من الشبكة، مش بس لما الطالب يدوس «احفظ». */
      if (!cached && !got.fromCache && isCacheable(url)) {
        const remembered = await rememberMaterial(url, got.blob);
        if (remembered) {
          setFromCache(true);
          announceSavedChange();
        }
      }

      /* الامتداد مش دايماً موجود (درايف بيرجّع octet-stream)، فبنبص على
         أول بايتات الملف: أي PDF بيبدأ بـ%PDF. */
      const head = new Uint8Array(await got.blob.slice(0, 5).arrayBuffer());
      const magic = String.fromCharCode(...head);
      const looksPdf = isPdf(url) || /\.pdf$/i.test(name || '') || magic.startsWith('%PDF');

      if (looksPdf) {
        try {
          const data = new Uint8Array(await got.blob.arrayBuffer());
          const doc = await pdfjs.getDocument({ data, standardFontDataUrl: '/pdfjs/standard_fonts/', disableFontFace: true }).promise;
          if (cancelled) return;
          setPdfDoc(doc);
          setPages(doc.numPages);
          setStatus('ready');
        } catch {
          if (!cancelled) setStatus('error');
        }
      } else {
        createdUrl = URL.createObjectURL(got.blob);
        setObjectUrl(createdUrl);
        setBlobKind(kindOf(got.blob, name));
        setStatus('ready');
      }
    })();

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [url]);

  useEffect(() => {
    if (!pdfDoc) return;
    let cancelled = false;
    const container = scrollRef.current;
    if (!container) return;

    (async () => {
      /* الخطوط المدمجة في الملف بتتحمّل بشكل غير متزامن؛ لو رسمنا قبلها
         pdf.js بيستبدلها بخط تاني والمسافات بين الحروف بتتلخبط. */
      try {
        await pdfDoc.fonts?.ready;
      } catch {
        /* لو فشلت، بنرسم بالخط البديل بدل ما نعلّق الشاشة */
      }
      for (let pageNo = 1; pageNo <= pdfDoc.numPages; pageNo++) {
        if (cancelled) return;
        const slot = container.querySelector<HTMLDivElement>(`[data-page="${pageNo}"]`);
        if (!slot) return;

        const page = await pdfDoc.getPage(pageNo);
        const base = page.getViewport({ scale: 1 });
        const width = container.clientWidth || 360;
        const scale = Math.min(2, Math.max(0.8, (width - 16) / base.width));
        const viewport = page.getViewport({ scale });
        const ratio = Math.min(2, window.devicePixelRatio || 1);

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width * ratio);
        canvas.height = Math.floor(viewport.height * ratio);
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
        canvas.className = 'rounded-lg bg-white';

        slot.style.height = 'auto';
        slot.replaceChildren(canvas);

        await page.render({
          canvasContext: canvas.getContext('2d') as CanvasRenderingContext2D,
          viewport,
          transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
        }).promise;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfDoc]);

  return createPortal(
    <div data-material-viewer className="fixed inset-0 z-[200] flex flex-col bg-canvas" dir="rtl">
      <header className="flex items-center gap-2 border-b border-hair bg-card px-3 py-2">
        <button
          type="button"
          onClick={onClose}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-muted-ink transition-colors hover:bg-canvas hover:text-ink"
          aria-label="إغلاق"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-body-sm font-semibold text-ink">{title}</p>
          <p className="text-micro text-muted-ink">
            {status === 'loading'
              ? 'بنجهّز الملف…'
              : status === 'error'
                ? 'مش محفوظ على الجهاز'
                : fromCache
                  ? 'محفوظ على الجهاز — بيفتح من غير نت'
                  : 'من الإنترنت'}
            {pages > 0 ? ` · ${new Intl.NumberFormat('ar-EG').format(pages)} صفحة` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3 text-micro font-semibold text-brand-ink"
        >
          <Download className="h-4 w-4" />
          نزّل
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-2 py-3">
        {status === 'loading' ? (
          <div className="flex h-full items-center justify-center gap-2 text-micro text-muted-ink">
            <Loader2 className="h-4 w-4 animate-spin" />
            بنجهّز الملف…
          </div>
        ) : status === 'error' ? (
          <div className="mx-auto mt-10 flex max-w-sm items-start gap-2 rounded-xl border border-dashed border-hair px-3 py-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-ink" />
            <p className="text-micro leading-relaxed text-muted-ink">
              الملف مش محفوظ على الجهاز، ومفيش نت دلوقتي. ارجع للقائمة وحمّله للمذاكرة أول ما تلاقي شبكة.
            </p>
          </div>
        ) : pdfDoc ? (
          <div className="space-y-2">
            {Array.from({ length: pages }, (_, i) => (
              <div
                key={i}
                data-page={i + 1}
                className="mx-auto w-full max-w-[900px] rounded-lg bg-white shadow-sm"
                style={{ minHeight: 220 }}
              />
            ))}
          </div>
        ) : objectUrl && blobKind === 'video' ? (
          <video src={objectUrl} controls autoPlay className="mx-auto max-h-[80vh] w-full rounded-xl" />
        ) : objectUrl && blobKind === 'image' ? (
          <img src={objectUrl} alt={title} className="mx-auto max-h-[85vh] w-auto rounded-xl object-contain" />
        ) : objectUrl ? (
          <div className="mx-auto mt-10 flex max-w-sm flex-col items-center gap-3 rounded-xl border border-dashed border-hair px-3 py-6 text-center">
            <FileText className="h-6 w-6 text-muted-ink" />
            <p className="text-micro leading-relaxed text-muted-ink">
              الملف ده مش PDF، فمش بيتعرض جوه التطبيق. نزّله على جهازك وافتحه من هناك.
            </p>
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3 text-micro font-semibold text-brand-ink"
            >
              <Download className="h-4 w-4" />
              نزّل الملف
            </button>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center gap-2 text-micro text-muted-ink">
            <FileText className="h-4 w-4" />
            مفيش حاجة تتعرض
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
