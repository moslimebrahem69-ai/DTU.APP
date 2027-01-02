import { Component, type ErrorInfo, type ReactNode } from 'react';
import { isChunkError, reloadForNewBuild } from '../../lib/lazyRoute';

/* ── آخر خط دفاع لو صفحة مش راضية تتحمّل ─────────────────────────────────
   لو ملف الصفحة مش موجود (ديبلوي جديد والطالب على القديم) والريفريش
   التلقائي اتعمل خلاص في آخر 30 ثانية، ما ينفعش نفضل نعمل reload في لوب.
   هنا بنوري الطالب شاشة قصيرة فيها زرار «حدّث الصفحة» بدل صفحة بيضاء. */

type Props = { children: ReactNode };
type State = { failed: boolean };

export class ChunkBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.error('[boundary]', error?.message, error?.stack?.slice(0, 400));
    /* خطأ تحميل ملف: نحاول الريفريش مرة واحدة من هنا كمان. */
    if (isChunkError(error)) reloadForNewBuild();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    /* شريط صغير في أول المحتوى، مش شاشة فاضية: الصفحة اللي كان فيها الطالب
       بتفضل زي ما هي حواليه، والتحديث اختياره هو. */
    return (
      <div className="mx-auto mb-3 flex w-full max-w-3xl items-center gap-2 rounded-xl border border-brand-hair bg-brand-tint px-3 py-2" dir="rtl">
        <p className="min-w-0 flex-1 text-micro font-semibold text-ink">
          فيه نسخة جديدة من التطبيق. حدّث الصفحة عشان تكمّل.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-8 shrink-0 cursor-pointer rounded-lg bg-brand px-3 text-micro font-bold text-brand-ink"
        >
          حدّث
        </button>
      </div>
    );
  }
}
