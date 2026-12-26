import { useEffect, useMemo, useState } from 'react';
import { Check, ListChecks } from 'lucide-react';
import simpleRaw from '../../data/simpleChecklist.json';
import auditRaw from '../../data/auditChecklist.json';
import { SIMPLE_AR as SIMPLE_ITEMS_AR } from '../../data/simpleChecklistAr';
import { AUDIT_AR_1 } from '../../data/auditChecklistAr1';
import { AUDIT_AR_2 } from '../../data/auditChecklistAr2';

type Item = { id: string; cat: string; t: string };
type List = { categories: { id: string; name: string }[]; items: Item[] };

const AUDIT_CATS: Record<string, string> = {
  '01': 'واجهة الاستخدام UI',
  '02': 'تجربة الاستخدام UX',
  '03': 'الموبايل والريسبونسف',
  '04': 'الفروت إند والشغل الفعلي',
  '05': 'الباك إند',
  '06': 'قاعدة البيانات وسلامة البيانات',
  '07': 'لوحة التحكم',
  '08': 'الدخول وإدارة المستخدمين',
  '09': 'الأمان والخصوصية',
  '10': 'الأداء والتحسين',
  '11': 'إمكانية الوصول',
  '12': 'SEO والظهور في البحث',
  '13': 'المحتوى وجودة البيزنس',
  '14': 'خصائص الـAI',
  '15': 'النشر والجاهزية للإنتاج',
};

const SIMPLE_CATS: Record<string, string> = {
  '1': 'الشكل والإحساس',
  '2': 'الرسالة واضحة',
  '3': 'الموبايل',
  '4': 'كل حاجة شغالة',
  '5': 'البيانات والفورمات',
  '6': 'الأمان',
  '7': 'السرعة والبحث',
  '8': 'خصائص الـAI',
  '9': 'المحتوى والصدق',
  '10': 'التسليم والإطلاق',
};

const ar = (n: number) => n.toLocaleString('ar-EG');

function useChecked(storageKey: string) {
  const [done, setDone] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '{}') as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(done));
    } catch {
      /* ignore */
    }
  }, [done, storageKey]);
  return [done, setDone] as const;
}

function Checklist({
  data,
  storageKey,
  names,
  itemsAr,
}: {
  data: List;
  storageKey: string;
  names: Record<string, string>;
  itemsAr: Record<string, string>;
}) {
  const [done, setDone] = useChecked(storageKey);
  const [openCat, setOpenCat] = useState<string | null>(data.categories[0]?.id ?? null);
  const total = data.items.length;
  const count = useMemo(() => data.items.filter((i) => done[i.id]).length, [data.items, done]);
  const pct = total ? Math.round((count / total) * 100) : 0;

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-1 mb-2 rounded-xl border border-hair bg-canvas/95 px-3 py-2 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <span className="text-label font-semibold text-ink">
            {ar(count)} من {ar(total)}
          </span>
          <button
            type="button"
            onClick={() => setDone({})}
            className="tap-44 rounded-lg border border-hair px-2 py-1 text-micro font-semibold text-muted-ink cursor-pointer"
          >
            ابدأ من جديد
          </button>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-hair">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="space-y-2">
        {data.categories.map((c) => {
          const items = data.items.filter((i) => i.cat === c.id);
          const cDone = items.filter((i) => done[i.id]).length;
          const open = openCat === c.id;
          return (
            <div key={c.id} className="overflow-hidden rounded-2xl border border-hair bg-card">
              <button
                type="button"
                onClick={() => setOpenCat(open ? null : c.id)}
                className="tap-44 flex w-full items-center justify-between gap-2 px-3 py-2.5 text-start cursor-pointer"
              >
                <span className="text-body-sm font-bold text-ink">{names[c.id] || c.name}</span>
                <span className="shrink-0 rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-micro font-semibold text-brand">
                  {ar(cDone)} / {ar(items.length)}
                </span>
              </button>
              {open && (
                <ul className="border-t border-hair px-1.5 pb-1.5">
                  {items.map((i) => (
                    <li key={i.id}>
                      <label className="tap-44 flex cursor-pointer items-start gap-2 rounded-lg px-1.5 py-2 hover:bg-canvas">
                        <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                          <input
                            type="checkbox"
                            checked={!!done[i.id]}
                            onChange={(e) => setDone((d) => ({ ...d, [i.id]: e.target.checked }))}
                            className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-hair bg-canvas checked:border-brand checked:bg-brand"
                          />
                          <Check className="pointer-events-none absolute h-3 w-3 text-brand-ink opacity-0 peer-checked:opacity-100" />
                        </span>
                        <span className={`text-label leading-relaxed ${done[i.id] ? 'text-muted-ink line-through' : 'text-ink'}`}>
                          {itemsAr[i.id] || i.t}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const AUDIT_ITEMS_AR: Record<string, string> = { ...AUDIT_AR_1, ...AUDIT_AR_2 };

export function Checklists() {
  const [tab, setTab] = useState<'simple' | 'audit'>('simple');
  return (
    <div>
      <div className="mb-2.5 flex gap-1.5">
        {(
          [
            ['simple', 'تشيك ليست الموقع', 'simpleRaw' as const],
            ['audit', 'أوديت الفول ستاك', 'auditRaw' as const],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`tap-44 flex-1 rounded-xl border px-2 py-2 text-label font-semibold cursor-pointer ${
              tab === k ? 'border-brand bg-brand text-brand-ink' : 'border-hair bg-card text-sub'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mb-2 flex items-start gap-1.5 text-micro text-muted-ink">
        <ListChecks className="mt-0.5 h-3 w-3 shrink-0 text-brand" />
        <span>علّم على اللي جربته فعلاً. التقدم بيتحفظ على جهازك، وتقدر ترجع له في أي وقت.</span>
      </p>
      {tab === 'simple' ? (
        <Checklist key="simple" data={simpleRaw as List} storageKey="dtu-vibe-simple" names={SIMPLE_CATS} itemsAr={SIMPLE_ITEMS_AR} />
      ) : (
        <Checklist key="audit" data={auditRaw as List} storageKey="dtu-vibe-audit" names={AUDIT_CATS} itemsAr={AUDIT_ITEMS_AR} />
      )}
    </div>
  );
}
