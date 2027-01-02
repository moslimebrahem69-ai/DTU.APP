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
    /* خطأ تحميل ملف: نحاول الريفريش مرة واحدة من هنا كمان. */
    if (isChunkError(error)) reloadForNewBuild();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto w-full max-w-[420px] px-4 py-16 text-center" dir="rtl">
        <p className="text-body font-bold text-ink">الصفحة محتاجة تحديث</p>
        <p className="mt-1 text-micro leading-relaxed text-muted-ink">
          نزّلنا نسخة جديدة من التطبيق، والصفحة دي كانت لسه على النسخة القديمة.
        </p>
        <button
          type="button"
          onClick={() => {
            this.setState({ failed: false });
            window.location.reload();
          }}
          className="mt-3 h-10 cursor-pointer rounded-xl bg-brand px-4 text-label font-bold text-brand-ink"
        >
          حدّث الصفحة
        </button>
      </div>
    );
  }
}
