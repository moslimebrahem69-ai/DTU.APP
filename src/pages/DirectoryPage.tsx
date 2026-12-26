import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpLeft, Globe, MapPin, MessageCircle, Phone, Search, Store, X } from 'lucide-react';
import raw from '../data/directory.json';
import { countLabel, longDate } from '../lib/projects';
import { Stagger } from '../components/Common/Stagger';

type Category = 'electronics' | 'mechanical' | 'fabrication' | 'design' | 'tools';

interface Entry {
  name: string;
  category: Category;
  city: string;
  governorate: string;
  area: string;
  address: string;
  phones: string[];
  whatsapp: string;
  site: string;
  map: string;
  note: string;
  source: string;
  verified: string;
}

const DATA = raw as { updated_at: string; items: Entry[] };

const CATEGORIES: Array<{ id: Category | 'all'; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'electronics', label: 'إلكترونيات' },
  { id: 'mechanical', label: 'قطع غيار' },
  { id: 'fabrication', label: 'تصنيع' },
  { id: 'design', label: 'تصميم' },
  { id: 'tools', label: 'أدوات' },
];

const CATEGORY_LABEL: Record<Category, string> = {
  electronics: 'إلكترونيات',
  mechanical: 'قطع غيار',
  fabrication: 'تصنيع',
  design: 'تصميم',
  tools: 'أدوات',
};

/** رقم مصري → لينك واتساب دولي. */
function waLink(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const intl = digits.startsWith('0') ? `20${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}`;
}

function EntryCard({ item }: { item: Entry }) {
  const phone = item.phones[0];
  // العنوان الكامل هو اللي بيتقرأ في التليفون، فسطر المكان مبيقولش نفس الحاجة مرتين
  const address = item.address?.trim() ?? '';
  const area = item.area?.trim() ?? '';
  const city = item.city?.trim() ?? '';
  const governorate = item.governorate?.trim() ?? '';
  const online = city.includes('أونلاين');
  /* فيه شارع ولا لأ؟ بنشيل المدينة والمحافظة من العنوان؛ لو مفيش حاجة باقية
     يبقى العنوان ده اسم المكان بس. ساعتها بنقول المدينة لوحدها، ومش بنحط
     سطر عنوان ناقص شكله عنوان اتقطع. */
  const remainder = address
    .replace(city, ' ')
    .replace(governorate, ' ')
    .replace(/[،,\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const hasStreet = remainder.length > 0;
  const areaInAddress = !!area && !!address && address.includes(area);
  const cityInAddress = !!city && !!address && address.includes(city);
  const place = hasStreet
    ? [areaInAddress || area === city ? '' : area, cityInAddress ? '' : city].filter(Boolean).join(' · ')
    : city;
  const showAddress = hasStreet && !!address && address !== area;
  /* زرار الخريطة: لو فيه شارع بنستخدم لينك المورد زي ما هو، ولو مفيش شارع
     فبنبحث بالاسم والمدينة بدل ما نشاور على نقطة إحنا مش عارفينها. */
  /* الخدمة الأونلاين ملهاش مكان نروحه، فبنعرض علامة كرة أرضية بدل الدبوس
     ومفيش زرار خريطة أصلًا. */
  const PlaceIcon = online ? Globe : MapPin;
  const mapHref = hasStreet && item.map
    ? item.map
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(online ? item.name : `${item.name} ${city}`)}`;
  return (
    <div className="rounded-2xl border border-hair bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-title font-bold leading-snug text-ink">{item.name}</h3>
          <div className="mt-0.5 flex items-start gap-1 text-label text-sub">
            <PlaceIcon className="mt-0.5 h-3 w-3 shrink-0 text-muted-ink" />
            <span className="min-w-0 break-words">
              {place && <span className="block">{place}</span>}
              {showAddress && (
                <span className={`block ${place ? 'mt-0.5 text-micro text-muted-ink' : ''}`}>{address}</span>
              )}
            </span>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-micro font-semibold text-brand">
          {CATEGORY_LABEL[item.category]}
        </span>
      </div>

      {item.note && <p className="mt-1.5 text-body-sm text-sub">{item.note}</p>}

      <div className="mt-2 flex items-center gap-1.5">
        {phone && (
          <a
            href={`tel:${phone}`}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-brand px-2 text-body-sm font-semibold text-brand-ink hover:opacity-90"
          >
            <Phone className="h-3.5 w-3.5" />
            اتصال
          </a>
        )}
        {item.whatsapp && (
          <a
            href={waLink(item.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-hair px-2 text-body-sm font-semibold text-sub hover:border-brand/40 hover:text-ink"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            واتساب
          </a>
        )}
        {item.site && (
          <a
            href={item.site}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex h-8 items-center justify-center gap-1 rounded-[10px] border border-hair px-2 text-micro font-semibold text-muted-ink hover:text-ink ${
              phone ? '' : 'flex-1'
            }`}
          >
            <ArrowUpLeft className="h-3 w-3" />
            الموقع
          </a>
        )}
        {!online && (
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`افتح مكان ${item.name} على الخريطة`}
            title="الخريطة"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-hair text-muted-ink hover:border-brand/40 hover:text-ink"
          >
            <MapPin className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

export function DirectoryPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [governorate, setGovernorate] = useState('all');
  const [city, setCity] = useState('all');
  const [visible, setVisible] = useState(24);
  const chipsRef = useRef<HTMLDivElement>(null);
  const [chipsOverflow, setChipsOverflow] = useState(false);

  // لما الشرائح تزيد عن عرض الشاشة بنطفي آخر بكسلات منها، عشان يبان إن فيه كمان على الشمال
  useEffect(() => {
    const el = chipsRef.current;
    if (!el) return;
    const check = () => setChipsOverflow(el.scrollWidth - el.clientWidth > 4);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const governorates = useMemo(() => {
    const set = new Set(DATA.items.map((item) => item.governorate).filter(Boolean));
    return Array.from(set).sort();
  }, []);

  /* المدن بتتبع المحافظة المختارة: اختار المنوفية تلاقى قويسنا وشبين الكوم وباقى مراكزها بس */
  const cities = useMemo(() => {
    const set = new Set(
      DATA.items
        .filter((item) => governorate === 'all' || item.governorate === governorate)
        .map((item) => item.city)
        .filter(Boolean)
    );
    return Array.from(set).sort();
  }, [governorate]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DATA.items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (governorate !== 'all' && item.governorate !== governorate) return false;
      if (city !== 'all' && item.city !== city) return false;
      if (!q) return true;
      const haystack = `${item.name} ${item.area} ${item.city} ${item.address} ${item.note}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category, governorate, city]);

  // مع دليل كبير (١٠٠+ مورد) بنعرض أول ٢٤ وبعدين «اعرض المزيد»، والقايمة بتبدأ من الأول مع أي فلتر
  useEffect(() => {
    setVisible(24);
  }, [query, category, governorate, city]);

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-4 lg:max-w-5xl">
      <div>
        <h1 className="text-head font-bold text-ink">دليل الموردين</h1>
        <p className="mt-0.5 text-label text-sub">
          كل اللي بيبيع مكونات المشاريع في مصر، واللي بيرسم ويصنّع: مكانه ورقمه وتواصل معاه على طول.
        </p>
      </div>

      <div className="rounded-2xl border border-hair bg-card p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute inset-y-0 end-2.5 my-auto h-3.5 w-3.5 text-muted-ink" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="دوّر على مورد أو منطقة أو حاجة بتتشرى…"
            className="w-full rounded-[10px] border border-hair bg-card py-2 pe-8 ps-2.5 text-body text-ink placeholder:text-muted-ink focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        {/* فلتر على مستويين: المحافظة الأول، وبعدها المدن اللي جواها */}
        <div className="mt-2 flex items-center gap-2">
          <select
            value={governorate}
            onChange={(e) => {
              setGovernorate(e.target.value);
              setCity('all');
            }}
            aria-label="المحافظة"
            className="h-9 min-w-0 flex-1 rounded-[10px] border border-hair bg-card px-2 text-label font-semibold text-sub focus:border-brand/50 focus:outline-none"
          >
            <option value="all">كل المحافظات</option>
            {governorates.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="المدينة"
            className="h-9 min-w-0 flex-1 rounded-[10px] border border-hair bg-card px-2 text-label font-semibold text-sub focus:border-brand/50 focus:outline-none"
          >
            <option value="all">كل المدن</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div
          ref={chipsRef}
          className="-mx-0.5 mt-2 flex gap-1.5 overflow-x-auto px-0.5 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={
            chipsOverflow
              ? {
                  maskImage: 'linear-gradient(to left, #000 82%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to left, #000 82%, transparent 100%)',
                }
              : undefined
          }
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`h-7 shrink-0 whitespace-nowrap rounded-full border px-2.5 text-label font-semibold transition-colors cursor-pointer ${
                category === cat.id
                  ? 'border-brand bg-brand text-brand-ink'
                  : 'border-hair bg-card text-sub hover:border-brand/40'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between px-1">
        <span className="text-micro font-semibold text-muted-ink tnum">
          {countLabel(results.length, { one: 'مورد', two: 'موردين', few: 'موردين', many: 'مورد' })}
        </span>
        {(query || category !== 'all' || governorate !== 'all' || city !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setGovernorate('all');
              setCity('all');
            }}
            className="inline-flex items-center gap-1 text-micro font-semibold text-muted-ink hover:text-ink cursor-pointer"
          >
            <X className="h-3 w-3" />
            شيل الفلتر
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hair bg-card px-4 py-8 text-center">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand">
            <Store className="h-5 w-5" />
          </div>
          <h3 className="mt-2.5 text-title font-bold text-ink">مفيش مورد مطابق</h3>
          <p className="mx-auto mt-1 max-w-[19rem] text-body-sm text-sub">
            جرّب كلمة تانية أو شيل الفلتر. الدليل بيزيد كل ما نتحقق من مورد جديد.
          </p>
        </div>
      ) : (
        <Stagger name="directory" className="grid gap-2 lg:grid-cols-2">
          {results.slice(0, visible).map((item) => (
            <EntryCard key={`${item.name}-${item.city}-${item.area}-${item.address}`} item={item} />
          ))}
        </Stagger>
      )}

      {results.length > visible && (
        <button
          type="button"
          onClick={() => setVisible((v) => v + 24)}
          className="mx-auto flex h-9 items-center justify-center rounded-[10px] border border-hair bg-card px-4 text-label font-semibold text-sub hover:border-brand/40 hover:text-ink cursor-pointer tnum"
        >
          اعرض المزيد ({countLabel(results.length - visible, { one: 'مورد', two: 'موردين', few: 'موردين', many: 'مورد' })})
        </button>
      )}

      <p className="px-1 pt-1 text-center text-micro text-muted-ink">
        آخر تحديث للدليل: {longDate(DATA.updated_at)}
      </p>
    </div>
  );
}
