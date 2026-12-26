import { Fragment, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronLeft, Clock, MapPin, X } from 'lucide-react';
import {
  KIND_LABELS,
  fetchActiveTrainings,
  isSoon,
  timeRangeLabel,
  whenLabel,
  type Training,
} from '../../lib/trainings';

const DISMISS_KEY = 'dtu-dismissed-trainings';

/**
 * مكان مكتوب عربي وإنجليزي مع بعض: الكسر جوه «On-site» بيقطع الأقواس ويقلبها.
 * فبنمنع الكسر جوه أي كلمة، والكسر يبقى بين الكلمات بس.
 */
function PlaceText({ text }: { text: string }) {
  const tokens = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {tokens.map((tok, i) => (
        <Fragment key={i}>
          <span className="whitespace-nowrap">{tok}</span>
          {i < tokens.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}

function readDismissed(): string[] {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

/** بانر الرئيسية: أي تدريب أو إيفنت بيبدأ خلال 3 أيام، بحالة «بكرة» واضحة. */
export function TrainingBanner() {
  const navigate = useNavigate();
  const [item, setItem] = useState<Training | null>(null);
  const [dismissed, setDismissed] = useState<string[]>(() => readDismissed());

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await fetchActiveTrainings();
      if (!alive || res.missing) return;
      const soon = res.rows.filter(isSoon);
      setItem(soon[0] ?? null);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!item || dismissed.includes(item.id)) return null;

  const dismiss = () => {
    const next = [...dismissed, item.id].slice(-30);
    setDismissed(next);
    try {
      localStorage.setItem(DISMISS_KEY, JSON.stringify(next));
    } catch {
      /* تجاهل: التخزين ممكن يكون مقفول */
    }
  };

  const startsAt = item.starts_at;
  const tomorrow = startsAt ? whenLabel(startsAt) === 'بكرة' : false;
  // التدريبات المتخزنة بتاريخ من غير ساعة مش بنعرضلها وقت، بدل «12:00 ص».
  const when = startsAt ? timeRangeLabel(startsAt, item.ends_at) : null;

  return (
    <section className="rounded-2xl border border-brand-hair bg-brand-tint p-3">
      <div className="flex items-start gap-2.5">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-brand text-brand-ink">
          <CalendarDays className="h-4 w-4" />
        </div>

        <button
          type="button"
          onClick={() => navigate('/trainings')}
          className="min-w-0 flex-1 text-start cursor-pointer"
        >
          <div className="flex items-center gap-1.5">
            <span className="text-micro font-semibold text-brand">
              {KIND_LABELS[item.kind]}
              {startsAt && !tomorrow && ` · ${whenLabel(startsAt)}`}
            </span>
            {tomorrow && (
              <span className="rounded-full bg-brand px-1.5 py-px text-micro font-bold text-brand-ink">
                بكرة
              </span>
            )}
          </div>
          {/* العنوان بيلف كامل: اسم التدريب بيتقطع لو اتقص، والبانر بياخد اللي يلزمه. */}
          <div className="mt-0.5 text-title font-bold leading-snug text-ink">{item.title}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-label text-sub">
            {when && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {when}
              </span>
            )}
            {item.location && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="line-clamp-2"><PlaceText text={item.location} /></span>
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 font-semibold text-brand">
              التفاصيل
              <ChevronLeft className="h-3 w-3" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={dismiss}
          aria-label="إخفاء"
          className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-muted-ink transition-colors hover:text-ink cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
