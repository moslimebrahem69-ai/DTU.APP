import { useEffect, useState } from 'react';
import { HardDrive } from 'lucide-react';
import { formatSpace, savedBytesTotal } from '../../lib/materialCache';

/**
 * سطر واحد يقول للطالب المساحة اللي الماتريال المحفوظة واخداها من مساحة
 * المتصفح. بيظهر بس لما يكون فيه ملف محفوظ، وبيتحدّث مع كل حفظ أو مسح.
 */
export function SavedSpace() {
  const [state, setState] = useState<{ saved: number; quota: number } | null>(null);

  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      const saved = await savedBytesTotal();
      let quota = 0;
      try {
        const estimate = await navigator.storage?.estimate?.();
        quota = estimate?.quota || 0;
      } catch {
        quota = 0;
      }
      if (alive) setState({ saved, quota });
    };
    void refresh();
    window.addEventListener('dtu-saved-changed', refresh);
    return () => {
      alive = false;
      window.removeEventListener('dtu-saved-changed', refresh);
    };
  }, []);

  if (!state || state.saved <= 0) return null;

  return (
    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-ink">
      <HardDrive className="h-3 w-3 shrink-0" />
      <span>
        محفوظ على الجهاز: {formatSpace(state.saved)}
        {state.quota > 0 ? ` من ${formatSpace(state.quota)}` : ''}
      </span>
    </p>
  );
}
