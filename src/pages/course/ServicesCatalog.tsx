import { useMemo, useState } from 'react';
import { Search, Info } from 'lucide-react';
import servicesRaw from '../../data/vibeServices.json';
import { SERVICES_AR } from '../../data/vibeServicesAr';

type Service = { code: string; name: string; price: string; Effort?: string; 'Recommended tool'?: string };

const CATS = [
  { key: 'A', ar: 'الأفراح والمناسبات' },
  { key: 'B', ar: 'الكارير والبراند الشخصي' },
  { key: 'C', ar: 'المطاعم والكافيهات' },
  { key: 'D', ar: 'المشاريع الصغيرة' },
  { key: 'E', ar: 'الخدمات المهنية' },
  { key: 'F', ar: 'أدوات تفاعلية' },
  { key: 'G', ar: 'منتجات بالـAI' },
];

const services = servicesRaw as Service[];
const ar = (n: number) => n.toLocaleString('ar-EG');
const effortAr = (e?: string) => {
  if (!e) return '';
  const low = /^Low/.test(e);
  const high = /^High/.test(e);
  const hours = e.match(/(\d+)\s*h/);
  return `${low ? 'سهلة' : high ? 'محتاجة وقت' : 'متوسطة'}${hours ? ` · حوالي ${ar(Number(hours[1]))} ساعة` : ''}`;
};

export function ServicesCatalog() {
  const [cat, setCat] = useState<string>('all');
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return services.filter((s) => {
      if (cat !== 'all' && s.code[0] !== cat) return false;
      if (!needle) return true;
      const a = SERVICES_AR[s.code];
      return (
        s.code.toLowerCase().includes(needle) ||
        s.name.toLowerCase().includes(needle) ||
        (a ? (a.name + ' ' + a.buyer + ' ' + a.what).toLowerCase().includes(needle) : false)
      );
    });
  }, [cat, q]);

  return (
    <div>
      <div className="mb-2 flex items-start gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-micro leading-relaxed text-amber-800 dark:text-amber-200">
        <Info className="mt-0.5 h-3 w-3 shrink-0" />
        <span>
          الأسعار هنا نطاقات تدريبية توضيحية بالجنيه المصري، مش متوسطات سوق. استخدمها كنقطة بداية وسعّر على شغلك الحقيقي.
        </span>
      </div>

      <div className="relative mb-2">
        <Search className="pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-ink" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="دوّر على خدمة: منيو، حاسبة، دعوة، شات بوت..."
          className="w-full rounded-xl border border-hair bg-card px-3 py-2 pe-8 text-label text-ink placeholder:text-muted-ink/70 focus:border-brand/50 focus:outline-none"
        />
      </div>

      <div className="-mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {[{ key: 'all', ar: 'الكل' }, ...CATS].map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCat(c.key)}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-micro font-semibold cursor-pointer ${
              cat === c.key ? 'border-brand bg-brand text-brand-ink' : 'border-hair bg-card text-sub'
            }`}
          >
            {c.ar}
          </button>
        ))}
      </div>

      <p className="mb-2 text-micro text-muted-ink">
        {ar(list.length)} من {ar(services.length)} خدمة
      </p>

      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {list.map((s) => {
          const a = SERVICES_AR[s.code];
          const catAr = CATS.find((c) => c.key === s.code[0])?.ar ?? '';
          return (
            <article key={s.code} className="rounded-2xl border border-hair bg-card p-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-body-sm font-bold text-ink">{a?.name ?? s.name}</h3>
                  <p className="mt-0.5 text-micro text-muted-ink">
                    {catAr} · {s.code}
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-micro font-semibold text-brand">
                  <bdi dir="ltr">{s.price}</bdi> ج.م
                </span>
              </div>
              <p className="mt-1.5 text-label leading-relaxed text-sub">{a?.what}</p>
              <p className="mt-1 text-micro text-muted-ink">
                <span className="font-semibold text-ink">لمين: </span>
                {a?.buyer}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {effortAr(s.Effort) && (
                  <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[10px] text-muted-ink">{effortAr(s.Effort)}</span>
                )}
                {s['Recommended tool'] && (
                  <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[10px] text-muted-ink" dir="ltr">
                    {s['Recommended tool']}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
