import { useMemo, useState } from 'react';
import { ArrowUpLeft, BadgeCheck, ChevronDown, CircleSlash, HelpCircle, Info, Wallet } from 'lucide-react';
import raw from '../../data/freelancePlatforms.json';
import { PLATFORM_LOGOS } from '../../data/platformLogos';
import { openSmartLink } from '../../utils/urlHelper';

type P = {
  id: string;
  name: string;
  name_ar: string;
  url: string;
  type: string;
  egypt: string;
  egypt_note: string;
  registration: string;
  work_ar: string;
  pay_ar: string;
  payout_ar: string;
  beginner_ar: string;
  status: 'open' | 'closed' | 'unverified';
  verified: string;
};

const data = raw as { headline_ar: string; counts: Record<string, number>; platforms: P[] };

const SELL = ['upwork', 'freelancer', 'peopleperhour', 'khamsat', 'mostaql', 'nafezly', 'kafiil', 'freelanceyard', 'braintrust'];
const TASKS = data.platforms.filter((p) => !SELL.includes(p.id)).map((p) => p.id);
const FAST = ['khamsat', 'nafezly', 'kafiil'];

const ar = (n: number) => n.toLocaleString('ar-EG');

const SHORT: Record<P['status'], string> = {
  open: 'متاحة',
  closed: 'مقفولة',
  unverified: 'للتحقق',
};

const STATUS: Record<P['status'], { label: string; cls: string; Icon: typeof BadgeCheck }> = {
  open: { label: 'متاحة لمصر', cls: 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300', Icon: BadgeCheck },
  closed: { label: 'غير متاحة لمصر', cls: 'border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-300', Icon: CircleSlash },
  unverified: { label: 'لم يتم التحقق', cls: 'border-amber-500/30 bg-amber-500/12 text-amber-800 dark:text-amber-200', Icon: HelpCircle },
};

/* شعار المنصة: الصورة الحقيقية من موقعها. لو مش موجودة أو فشلت في التحميل،
   حرف أول الاسم في مربع — مفيش صورة مكسورة. */
function PlatformLogo({ p }: { p: P }) {
  const [failed, setFailed] = useState(false);
  const src = PLATFORM_LOGOS[p.id];
  const initial = (p.name || '?').trim().charAt(0).toUpperCase();
  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-hair bg-canvas text-body font-bold text-sub"
      >
        {initial}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-9 w-9 shrink-0 rounded-[10px] border border-hair bg-white object-contain p-1"
    />
  );
}

function Card({ p }: { p: P }) {
  /* سطر مقفول لكل منصة زي سطور المواد في صفحة الاختبارات: شعار + اسم +
     حالة قصيرة. التفاصيل بتتفتح باللمس في مكانها، فالصفحة تبقى ليستة
     منصات مش كروت مفرودة كلها. */
  const [open, setOpen] = useState(false);
  const s = STATUS[p.status];
  const Icon = s.Icon;
  const fast = FAST.includes(p.id);

  return (
    <section className="overflow-hidden rounded-xl border border-hair bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-2.5 py-2 text-start cursor-pointer"
      >
        <PlatformLogo p={p} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-sm font-semibold text-ink">{p.name_ar}</span>
          <span className="mt-0.5 block truncate text-[11px] text-muted-ink">{p.type}</span>
        </span>
        <span className={`flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${s.cls}`}>
          <Icon className="h-2.5 w-2.5" />
          {SHORT[p.status]}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-ink/70 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="border-t border-hair/70 px-2.5 py-2">
          <p className="text-label leading-relaxed text-sub">{p.work_ar}</p>

          <div className="mt-1.5 rounded-lg bg-canvas px-2 py-1.5">
            <p className="text-micro leading-relaxed text-muted-ink">
              <span className="font-semibold text-ink">مصر: </span>
              {p.egypt}
              {p.egypt_note && <span className="text-muted-ink"> — {p.egypt_note}</span>}
            </p>
            <p className="mt-1 text-micro leading-relaxed text-muted-ink">
              <span className="font-semibold text-ink">السحب: </span>
              {p.payout_ar}
            </p>
          </div>

          <p className="mt-1.5 text-micro leading-relaxed text-muted-ink">
            <span className="font-semibold text-ink">مبتدئ من مصر: </span>
            {p.beginner_ar}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => openSmartLink(p.url, p.name, () => window.open(p.url, '_blank', 'noopener'))}
              className="tap-44 flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-micro font-semibold text-brand-ink cursor-pointer"
            >
              زيارة
              <ArrowUpLeft className="h-3 w-3" />
            </button>
            <span className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${s.cls}`}>
              <Icon className="h-2.5 w-2.5" />
              {s.label}
            </span>
            {fast && (
              <span className="flex items-center gap-1 rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-[10px] font-semibold text-brand">
                <Wallet className="h-2.5 w-2.5" />
                أسرع أول دفعة
              </span>
            )}
            {p.verified !== 'verified' && (
              <span className="rounded-full border border-hair px-2 py-0.5 text-[10px] text-muted-ink">
                {p.verified === 'partly' ? 'تحقق جزئي' : 'لم أتحقق'}
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Group({ title, note, ids, filter }: { title: string; note: string; ids: string[]; filter: string }) {
  const list = useMemo(() => {
    const order: Record<string, number> = { open: 0, unverified: 1, closed: 2 };
    return data.platforms
      .filter((p) => ids.includes(p.id))
      .filter((p) => filter === 'all' || p.status === filter)
      .sort((a, b) => order[a.status] - order[b.status] || Number(FAST.includes(b.id)) - Number(FAST.includes(a.id)) || a.name_ar.localeCompare(b.name_ar, 'ar'));
  }, [ids, filter]);

  return (
    <section className="mb-4">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <h2 className="text-title font-bold text-ink">{title}</h2>
        <span className="text-micro text-muted-ink">{ar(list.length)} منصة</span>
      </div>
      <p className="mb-2 text-micro leading-relaxed text-muted-ink">{note}</p>
      {list.length === 0 ? (
        <p className="rounded-xl border border-hair bg-card p-3 text-label text-muted-ink">مفيش منصات بالحالة دي في المجموعة.</p>
      ) : (
        <div className="space-y-1.5">
          {list.map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}

export function PlatformList() {
  const [filter, setFilter] = useState<'all' | 'open' | 'closed' | 'unverified'>('all');
  const chips = [
    { k: 'all', label: 'الكل', n: data.counts.total },
    { k: 'open', label: 'متاحة لمصر', n: data.counts.open_to_egypt },
    { k: 'closed', label: 'غير متاحة', n: data.counts.closed_or_not_available },
    { k: 'unverified', label: 'لم يتم التحقق', n: data.counts.unverified },
  ] as const;

  return (
    <section className="mb-4">
      <div className="mb-2 flex items-center gap-1.5">
        <Wallet className="h-4 w-4 text-brand" />
        <h2 className="text-title font-bold text-ink">منصات الشغل</h2>
      </div>

      <p className="mb-2 rounded-2xl border border-hair bg-card p-2.5 text-label leading-relaxed text-sub">{data.headline_ar}</p>

      <div className="mb-2 flex items-start gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-micro leading-relaxed text-amber-800 dark:text-amber-200">
        <Info className="mt-0.5 h-3 w-3 shrink-0" />
        <span>
          خمسات ومستقل بيدفعوا PayPal، وما قدرناش نتأكد إن حساب مصري يقدر يسحب منه، فاتأكد من ده قبل ما تعتمد عليهم
          كطريقة الدفع الأساسية.
        </span>
      </div>

      <div className="-mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {chips.map((c) => (
          <button
            key={c.k}
            type="button"
            onClick={() => setFilter(c.k)}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-micro font-semibold cursor-pointer ${
              filter === c.k ? 'border-brand bg-brand text-brand-ink' : 'border-hair bg-card text-sub'
            }`}
          >
            {c.label} · {ar(c.n)}
          </button>
        ))}
      </div>

      <Group
        title="منصات فريلانس"
        note="تبيع مهارة وتنافس على شغل: عرض، ملف شخصي، وتقييمات."
        ids={SELL}
        filter={filter}
      />
      <Group
        title="منصات مهام ودفع مقابل الشغل"
        note="الشغل فيها مهام صغيرة أو تقييم AI أو وسم بيانات أو اختبار تطبيقات، مش مشروع كامل."
        ids={TASKS}
        filter={filter}
      />
    </section>
  );
}
