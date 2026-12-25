import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpLeft,
  CalendarPlus,
  CalendarDays,
  Clock,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import {
  KIND_LABELS,
  deadlineLabel,
  dayNumber,
  fetchActiveTrainings,
  fullDate,
  isPast,
  monthName,
  timeRangeLabel,
  whenLabel,
  downloadIcs,
  type Training,
} from '../lib/trainings';

function KindBadge({ kind }: { kind: Training['kind'] }) {
  const tone =
    kind === 'training'
      ? 'bg-brand-tint text-brand border-brand-hair'
      : kind === 'event'
      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400'
      : 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400';
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-micro font-semibold ${tone}`}>
      {KIND_LABELS[kind]}
    </span>
  );
}

function DateBlock({ iso, muted }: { iso: string; muted?: boolean }) {
  return (
    <div
      className={`flex w-[3.75rem] shrink-0 flex-col items-center justify-center rounded-xl border py-2 ${
        muted ? 'border-hair bg-canvas text-muted-ink' : 'border-brand-hair bg-brand-tint text-brand'
      }`}
    >
      <span className="tnum whitespace-nowrap text-title font-bold leading-none">{dayNumber(iso)}</span>
      <span className="mt-1 whitespace-nowrap text-micro font-semibold leading-none">{monthName(iso)}</span>
    </div>
  );
}

function TrainingCard({ item, muted }: { item: Training; muted?: boolean }) {
  const deadline = deadlineLabel(item);
  return (
    <div
      className={`rounded-2xl border bg-card p-3 ${muted ? 'border-hair opacity-80' : 'border-hair'}`}
    >
      <div className="flex items-start gap-3">
        <DateBlock iso={item.starts_at} muted={muted} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <KindBadge kind={item.kind} />
            {!muted && (
              <span className="text-micro font-semibold text-muted-ink">{whenLabel(item.starts_at)}</span>
            )}
          </div>

          <h3 className="mt-1 text-title font-bold leading-snug text-ink">{item.title}</h3>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-label text-sub">
            {timeRangeLabel(item.starts_at, item.ends_at) && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3 shrink-0" />
                {timeRangeLabel(item.starts_at, item.ends_at)}
              </span>
            )}
            {item.location && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{item.location}</span>
              </span>
            )}
          </div>

          {item.description && (
            <p className="mt-1.5 line-clamp-3 text-body-sm text-sub">{item.description}</p>
          )}

          <div className="mt-1 text-label text-muted-ink">{fullDate(item.starts_at)}</div>

          {deadline && !muted && (
            <div
              className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-micro font-semibold ${
                deadline === 'التقديم اتقفل'
                  ? 'bg-muted text-muted-foreground'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
              }`}
            >
              {deadline}
            </div>
          )}

          <div className="mt-2.5 flex items-center gap-2">
            {item.application_url && !muted && (
              <a
                href={item.application_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-brand px-3 text-body-sm font-semibold text-brand-ink transition-opacity hover:opacity-90"
              >
                <ArrowUpLeft className="h-3.5 w-3.5" />
                قدّم من هنا
              </a>
            )}
            <button
              type="button"
              onClick={() => downloadIcs(item)}
              className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-[10px] border border-hair px-3 text-body-sm font-semibold text-sub transition-colors hover:border-brand/40 hover:text-ink cursor-pointer ${
                item.application_url && !muted ? '' : 'flex-1'
              }`}
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              ضيفه للتقويم
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ missing }: { missing: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed border-hair bg-card px-4 py-8 text-center">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand">
        <CalendarDays className="h-5 w-5" />
      </div>
      <h3 className="mt-2.5 text-title font-bold text-ink">مفيش تدريبات أو إيفنتس منزّلة دلوقتي</h3>
      <p className="mx-auto mt-1 max-w-[19rem] text-body-sm text-sub">
        {missing
          ? 'الأدمن لسه بيفعّل صفحة التدريبات. أول ما ينزل تدريب أو إيفنت هيظهر هنا بميعاده ومكانه ولينك التقديم.'
          : 'هننزّل هنا كل تدريب وإيفنت جديد بميعاده ومكانه ولينك التقديم، وتقدر تضيفه للتقويم بضغطة.'}
      </p>
    </div>
  );
}

export function TrainingsPage() {
  const [rows, setRows] = useState<Training[]>([]);
  const [missing, setMissing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await fetchActiveTrainings();
      if (!alive) return;
      setRows(res.rows);
      setMissing(res.missing);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const { upcoming, past } = useMemo(() => {
    const up: Training[] = [];
    const old: Training[] = [];
    for (const item of rows) {
      (isPast(item) ? old : up).push(item);
    }
    up.sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
    old.sort((a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime());
    return { upcoming: up, past: old };
  }, [rows]);

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-4">
      <div>
        <h1 className="text-head font-bold text-ink">التدريبات والإيفنتس</h1>
        <p className="mt-0.5 text-label text-sub">
          تدريبات وإيفنتات وكورسات بتتعلن من الكلية، مع الميعاد والمكان ولينك التقديم.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-hair bg-card py-12 text-muted-ink">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : rows.length === 0 ? (
        <EmptyState missing={missing} />
      ) : (
        <>
          {upcoming.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 px-0.5">
                <Sparkles className="h-3.5 w-3.5 text-brand" />
                <span className="text-label font-semibold text-brand">الجاي</span>
                <span className="tnum text-micro text-muted-ink">({upcoming.length})</span>
              </div>
              {upcoming.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: Math.min(i * 0.03, 0.2) }}
                >
                  <TrainingCard item={item} />
                </motion.div>
              ))}
            </section>
          )}

          {past.length > 0 && (
            <section className="space-y-2 pt-1">
              <div className="px-0.5 text-label font-semibold text-muted-ink">
                اللي فات ({past.length})
              </div>
              {past.map((item) => (
                <TrainingCard key={item.id} item={item} muted />
              ))}
            </section>
          )}

          {upcoming.length === 0 && past.length > 0 && (
            <p className="px-1 text-body-sm text-sub">
              مفيش حاجة جاية دلوقتي. كل اللي فات محفوظ تحت لو حبيت ترجعله.
            </p>
          )}
        </>
      )}
    </div>
  );
}
