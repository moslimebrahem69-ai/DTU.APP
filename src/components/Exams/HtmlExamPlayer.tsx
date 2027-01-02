import { useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { isDriveUrl, openInNewTab } from '../../utils/urlHelper';

/* ── لاعب الاختبار المضمّن ────────────────────────────────────────────────
   نفس اللاعب لكل اختبار إلكتروني: اللي جوه الكود واللي اتعمل من لوحة
   الإدارة. الاختبار بيتعرض في فريم كامل الشاشة، بشريط رفيع فوقه فيه
   العنوان وإنهاء وإغلاق.

   الاختبارات اللي فيها لينكات Google Drive كانت بتفتح تاب جديد بيورّث
   الـsandbox، ودرايف بيرفض يشتغل جواه (refused to connect). فالفريم بيسمح
   للتاب الجديد إنه يهرب من الـsandbox، وأي لينك درايف بنمسكه بنفسنا
   ونفتحه في تاب نضيف.

   وصفحات الاختبار بتيجي بهيدرها الخاص (بانر براند + صف أقسام بيلف على ٣
   سطور على الموبايل) وبيعمل sticky فبياكل نص الشاشة. بنحقن ستايل صغير جوه
   الفريم بيشيل بانر البراند ويخلي صف الأقسام سطر واحد رفيع بيتسحب أفقيًا. */

const EXAM_FRAME_CSS = `
  .topbar .brand, header.topbar .brand, .topbar-inner .brand { display: none !important; }
  header.topbar, .topbar {
    position: sticky !important; top: 0 !important;
    box-shadow: none !important;
    border-bottom: 1px solid var(--border, #e5e7eb) !important;
  }
  .topbar-inner {
    padding: 6px 10px !important;
    gap: 6px !important;
    flex-wrap: nowrap !important;
    max-width: none !important;
  }
  .nav-pills {
    display: flex !important;
    flex-wrap: nowrap !important;
    gap: 6px !important;
    width: 100% !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }
  .nav-pills::-webkit-scrollbar { display: none; height: 0; }
  .nav-btn, .subtab {
    font-size: 12px !important;
    padding: 5px 10px !important;
    white-space: nowrap !important;
    flex: 0 0 auto !important;
  }
  .container { padding-top: 10px !important; }
  .toast { bottom: calc(16px + env(safe-area-inset-bottom)) !important; }
`;

/** ستايل الفريم + تقليم الهيدر التخين + تحويل لينكات درايف لتاب خارجي. */
function decorateExamFrame(doc: Document) {
  if (!doc.getElementById('dtu-exam-player-css')) {
    const style = doc.createElement('style');
    style.id = 'dtu-exam-player-css';
    style.textContent = EXAM_FRAME_CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }

  const header = doc.querySelector('header');
  if (header && header.getBoundingClientRect().height > 72) {
    const nav = header.querySelector('nav, .nav-pills');
    const parent = nav?.parentElement;
    if (nav && parent) {
      Array.from(parent.children).forEach((child) => {
        if (child !== nav && !child.contains(nav)) {
          (child as HTMLElement).style.display = 'none';
        }
      });
      (parent as HTMLElement).style.padding = '4px 10px';
      (parent as HTMLElement).style.flexWrap = 'nowrap';
    }
  }

  doc.addEventListener(
    'click',
    (event) => {
      const anchor = (event.target as HTMLElement | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!isDriveUrl(href)) return;
      event.preventDefault();
      openInNewTab(href);
    },
    true
  );
}

export function HtmlExamPlayer({
  title,
  subtitle,
  html,
  onClose,
}: {
  title: string;
  subtitle?: string | null;
  html: string;
  onClose: () => void;
}) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const handleLoad = useCallback(() => {
    const doc = frameRef.current?.contentDocument;
    if (doc) decorateExamFrame(doc);
  }, []);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-background"
      style={{ height: '100dvh' }}
      data-exam-player
    >
      <div
        className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 sm:px-4"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          minHeight: 'calc(3rem + env(safe-area-inset-top))',
        }}
      >
        <h2 className="min-w-0 truncate text-[13px] font-bold sm:text-sm">
          {title}
          {subtitle && (
            <span className="hidden font-medium text-muted-foreground sm:inline">{' · '}{subtitle}</span>
          )}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-[11px] font-bold text-red-500 transition-colors hover:bg-red-500/20 sm:text-xs"
        >
          <X className="h-3.5 w-3.5" /> إنهاء وإغلاق
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden bg-white">
        <iframe
          srcDoc={html}
          title={title}
          sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-same-origin"
          ref={frameRef}
          onLoad={handleLoad}
          className="block h-full w-full border-0"
        />
      </div>
    </motion.div>,
    document.body
  );
}
