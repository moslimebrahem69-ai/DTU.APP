import { useCallback, useEffect, useRef, useState } from 'react';
import { CloudDownload, HardDrive, Loader2, Pause, Play, WifiOff, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  collectScopeFiles,
  readManifest,
  runBulk,
  scopeTotals,
  type BulkFile,
  type BulkProgress,
} from '../../lib/bulkDownload';
import { formatSpace } from '../../lib/materialCache';

type Phase = 'idle' | 'preparing' | 'ready' | 'running' | 'paused' | 'done';

/**
 * زرار «نزّل كل الماتريال» بتاع فرقة وقسم واحد.
 * بيحسب الحجم الكلي والمساحة الفاضية الأول، وبيقف لو مش هيكفي، وبيستكمل
 * من المكان اللي وقف عنده لو النت قطع.
 */
export function BulkDownloadCard({
  yearId,
  deptId,
  label,
}: {
  yearId: string;
  deptId: string;
  label: string;
}) {
  const scope = `${yearId}:${deptId}`;
  const [phase, setPhase] = useState<Phase>('idle');
  const [files, setFiles] = useState<BulkFile[]>([]);
  const [bytesTotal, setBytesTotal] = useState(0);
  const [free, setFree] = useState(0);
  const [progress, setProgress] = useState<BulkProgress | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const cancelRef = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const manifest = readManifest(scope);
    if (manifest.total > 0 && manifest.done.length > 0 && manifest.done.length < manifest.total) {
      setProgress({
        state: 'paused',
        total: manifest.total,
        done: manifest.done.length,
        bytes: manifest.bytes,
        bytesTotal: manifest.bytesTotal,
        failed: manifest.failed.length,
      });
      setPhase('paused');
    }
    return () => {
      mounted.current = false;
    };
  }, [scope]);

  const prepare = useCallback(async () => {
    setPhase('preparing');
    setNote(null);
    try {
      const all = await collectScopeFiles(yearId, deptId);
      const { bytes, missing } = await scopeTotals(all);
      let quota = 0;
      let usage = 0;
      try {
        const estimate = await navigator.storage?.estimate?.();
        quota = estimate?.quota || 0;
        usage = estimate?.usage || 0;
      } catch {
        quota = 0;
      }
      if (!mounted.current) return;
      setFiles(missing.length ? missing : all);
      setBytesTotal(bytes);
      setFree(quota ? Math.max(0, quota - usage) : 0);
      setPhase('ready');
      if (all.length === 0) setNote('مفيش ملفات متاحة للفرقة دي دلوقتي.');
    } catch {
      if (!mounted.current) return;
      setNote('مش قادرين نجهّز القايمة دلوقتي. جرّب تاني وانت على شبكة.');
      setPhase('idle');
    }
  }, [yearId, deptId]);

  const start = useCallback(async () => {
    cancelRef.current = false;
    setPhase('running');
    const result = await runBulk(
      scope,
      files,
      (next) => {
        if (mounted.current) setProgress(next);
      },
      () => cancelRef.current,
    );
    if (!mounted.current) return;
    if (result === 'done') {
      setPhase('done');
    } else {
      setPhase('paused');
      setNote('اتوقف التنزيل. اللي اتحفظ فاضل على الجهاز، وتقدر تكمّل من هنا.');
    }
  }, [files, scope]);

  const notEnough = free > 0 && bytesTotal > free * 0.95;
  const cellular =
    typeof navigator !== 'undefined' &&
    /cellular/i.test(String((navigator as unknown as { connection?: { type?: string } }).connection?.type || ''));

  const doneCount = progress?.done ?? 0;
  const total = progress?.total ?? files.length;
  const savedBytes = progress?.bytes ?? 0;
  const percent = total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : 0;

  if (phase === 'running') {
    return (
      <div className="mt-2 rounded-xl border border-brand/30 bg-brand-tint/40 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-bold text-ink">بننزّل ماتريال {label}</span>
          <button
            type="button"
            onClick={() => {
              cancelRef.current = true;
            }}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-hair bg-card px-2 text-[11px] font-semibold text-sub"
          >
            إيقاف
            <Pause className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-hair">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-1 text-[10.5px] tabular-nums text-muted-ink">
          {doneCount.toLocaleString('ar-EG')} من {total.toLocaleString('ar-EG')} ·{' '}
          {formatSpace(savedBytes)} من {formatSpace(bytesTotal)}
        </p>
      </div>
    );
  }

  if (phase === 'ready') {
    return (
      <div className="mt-2 rounded-xl border border-hair bg-card px-3 py-2.5">
        <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-ink">
          <HardDrive className="h-3.5 w-3.5 text-brand" />
          ماتريال {label} كلها على الجهاز
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-sub">
          {files.length.toLocaleString('ar-EG')} ملف · {formatSpace(bytesTotal)}
          {free > 0 ? ` · فاضي على الجهاز ${formatSpace(free)}` : ''}
        </p>
        {notEnough ? (
          <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-300">
              المساحة مش هتكفي: الملفات محتاجة {formatSpace(bytesTotal)} والفاضي {formatSpace(free)}. امسح
              ملفات محفوظة أو نزّل مادة واحدة من الكروت تحت — مبنكتبش نص ملف.
            </p>
          </div>
        ) : (
          <>
            {cellular && (
              <p className="mt-1 flex items-center gap-1.5 text-[10.5px] text-amber-700 dark:text-amber-400">
                <WifiOff className="h-3 w-3 shrink-0" />
                انت على بيانات موبايل — التنزيل ده {formatSpace(bytesTotal)}
              </p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => void start()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-[11.5px] font-bold text-brand-ink"
              >
                ابدأ التنزيل
                <Play className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPhase('idle')}
                className="inline-flex h-8 items-center rounded-lg border border-hair px-3 text-[11.5px] font-semibold text-sub"
              >
                إلغاء
              </button>
            </div>
            <p className="mt-1.5 text-[10px] text-muted-ink">الأفضل على الواي فاي. لو النت قطع بيكمّل من مكانه.</p>
          </>
        )}
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="mt-2 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <p className="text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
          ماتريال {label} كلها محفوظة على الجهاز — بتفتح من غير نت.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => void (phase === 'paused' ? start() : prepare())}
        disabled={phase === 'preparing'}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-brand/40 bg-brand-tint px-3 text-[11.5px] font-bold text-brand disabled:opacity-70"
      >
        {phase === 'preparing' ? (
          <>
            بنجهّز القايمة…
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          </>
        ) : phase === 'paused' ? (
          <>
            كمّل التنزيل ({doneCount.toLocaleString('ar-EG')} من {total.toLocaleString('ar-EG')})
            <Play className="h-3.5 w-3.5" />
          </>
        ) : (
          <>
            نزّل كل الماتريال
            <CloudDownload className="h-3.5 w-3.5" />
          </>
        )}
      </button>
      {phase === 'paused' && progress && (
        <p className="mt-1 text-[10.5px] tabular-nums text-muted-ink">
          {formatSpace(progress.bytes)} اتحفظوا من {formatSpace(progress.bytesTotal || bytesTotal)}
        </p>
      )}
      {note && <p className="mt-1 text-[10.5px] leading-relaxed text-muted-ink">{note}</p>}
    </div>
  );
}
