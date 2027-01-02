import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, RotateCcw } from 'lucide-react';

/* ── صف الفلاتر المنسدلة ──────────────────────────────────────────────────
   الشكل المطلوب: صف واحد فيه فلتر لكل حاجة (الفئة، اللغة، السعر...)، كل واحد
   مقفول وبيبان عليه اللي مختاره وشيفرون، وتدوس عليه تنزل ليستة تختار منها
   واحد. «الكل» هو التصفير في كل فلتر، والعدد بيتكتب جوه الاختيار نفسه مش
   على الزرار. الصف بيلزق تحت الهيدر والليستة بتتحرك تحته. */

export type FilterOption = { value: string; label: string; count?: number; icon?: ReactNode };

export function FilterRow({ children }: { children: ReactNode }) {
  return (
    <div className="sticky top-14 z-20 -mx-1 bg-canvas/95 px-1 py-1 backdrop-blur">
      <div className="[-ms-overflow-style:none] [scrollbar-width:none] flex flex-nowrap items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </div>
  );
}

export function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  /** اسم الفلتر اللي بيظهر جوه الاختيارات (مش على الزرار) */
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent | TouchEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('touchstart', onDoc);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('touchstart', onDoc);
    };
  }, [open]);

  const current = options.find((option) => option.value === value) ?? options[0];

  return (
    <div ref={box} className="relative shrink-0">
      <button
        ref={trigger}
        type="button"
        onClick={() => {
          /* اللوحة بتتحط ثابت في الشاشة: الصف نفسه بيتسحب أفقيًا، وأي حاجة
             جواه بتتقص. فبنقيس الزرار ونرسم اللوحة في البودي. */
          const rect = trigger.current?.getBoundingClientRect();
          if (rect) {
            setPos({
              top: rect.bottom + 6,
              left: Math.min(Math.max(8, rect.left), window.innerWidth - 8 - 176),
            });
          }
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-label={label}
        className={`flex h-7 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-micro font-semibold transition-colors cursor-pointer ${
          value !== options[0]?.value
            ? 'border-brand bg-brand-tint text-brand'
            : 'border-hair bg-card text-sub'
        }`}
      >
        {/* لو الفلتر على «الكل» بنكتب اسمه عشان صف فيه أكتر من «الكل» يبقى مفهوم */}
        <span className="max-w-[7.5rem] truncate">{value === options[0]?.value ? label : (current?.label ?? label)}</span>
        <ChevronDown className={`h-3 w-3 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && pos && createPortal(
        <div
          role="listbox"
          style={{ position: 'fixed', top: pos.top, left: pos.left }}
          className="z-[60] max-h-[16rem] w-[11rem] overflow-y-auto rounded-xl border border-hair bg-card py-1 shadow-lg"
        >
          {options.map((option, index) => {
            const active = option.value === value;
            /* أول اختيار هو التصفير («كل ...»)، وبيبقى مفصول بخط عشان ميتلخبطش
               مع اختيار حقيقي اسمه قريب منه زي «مواد لكل الأقسام». */
            const isReset = index === 0;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`mx-1 flex w-[calc(100%-0.5rem)] items-center gap-1.5 rounded-lg px-2 py-1.5 text-start text-micro cursor-pointer ${
                  isReset ? 'mb-1 border-b border-hair pb-2' : ''
                } ${active ? 'bg-brand-tint font-bold text-brand' : 'text-sub hover:bg-canvas hover:text-ink'}`}
              >
                {/* أيقونة صغيرة خفيفة كإشارة، مش عمود تاني */}
                <span className={`grid h-4 w-4 shrink-0 place-items-center ${active ? 'text-brand' : 'text-muted-ink/80'}`}>
                  {isReset ? <RotateCcw className="h-3.5 w-3.5" /> : (option.icon ?? null)}
                </span>
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {typeof option.count === 'number' && option.count > 0 && (
                  <span className="shrink-0 text-[10px] font-semibold text-muted-ink tnum">{option.count}</span>
                )}
                {active && <Check className="h-3 w-3 shrink-0" />}
              </button>
            );
          })}
        </div>,
        document.body
      )}
    </div>
  );
}
