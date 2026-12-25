import { cn } from '../../lib/utils';

/** One shimmering block. Loading is shown as the shape of what is coming,
 *  never as a spinner. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('skeleton rounded-lg', className)} />;
}

/** The shape of a page while its code and data are on the way: title, one
 *  raised surface, then rows. Same blocks as the real pages, so nothing jumps
 *  when the content lands. */
export function PageSkeleton() {
  return (
    <div className="space-y-8 pb-0" role="status" aria-label="جاري التحميل">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3.5 w-24" />
        </div>
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>

      <Skeleton className="h-[86px] w-full rounded-2xl" />

      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-2.5 py-2">
            <Skeleton className="h-1.5 w-1.5 rounded-full" />
            <Skeleton className="h-3.5 w-14" />
            <Skeleton className="h-3.5 flex-1" />
            <Skeleton className="h-3 w-10" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-[74px] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

/** The shape of a list while it loads: three rows of the card that is coming. */
export function RowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2" role="status" aria-label="جاري التحميل">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2 rounded-2xl border border-hair bg-card p-3.5">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}
