import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/* ── صف الفلاتر المنسدلة ──────────────────────────────────────────────────
   الشكل المطلوب: صف واحد فيه فلتر لكل حاجة (الفئة، اللغة، السعر...)، كل واحد
   مقفول وبيبان عليه اللي مختاره وشيفرون، وتدوس عليه تنزل ليستة تختار منها
   واحد. «الكل» هو التصفير في كل فلتر، والعدد بيتكتب جوه الاختيار نفسه مش
   على الزرار. الصف بيلزق تحت الهيدر والليستة بتتحرك تحته. */

export type FilterOption = { value: string; label: string; count?: number };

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
  const box = useRef<HTMLDivElement>(null);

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
        type="button"
        onClick={() => setOpen((v) => !v)}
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

      {open && (
        <div
          role="listbox"
          className="absolute end-0 top-8 z-30 max-h-[16rem] w-[11rem] overflow-y-auto rounded-xl border border-hair bg-card py-1 shadow-lg"
        >
          {options.map((option) => {
            const active = option.value === value;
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
                className={`flex w-full items-center gap-1.5 px-2.5 py-1.5 text-start text-micro cursor-pointer ${
                  active ? 'font-bold text-brand' : 'text-sub hover:text-ink'
                }`}
              >
                <span className="min-w-0 flex-1 truncate">
                  {option.label}
                  {typeof option.count === 'number' && option.count > 0 && (
                    <span className="ms-1 text-[10px] font-semibold text-muted-ink tnum">{option.count}</span>
                  )}
                </span>
                {active && <Check className="h-3 w-3 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
