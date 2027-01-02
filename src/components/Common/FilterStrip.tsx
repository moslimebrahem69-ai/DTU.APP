import type { ReactNode } from 'react';

/* ── شريط الفلاتر ─────────────────────────────────────────────────────────
   شريط واحد زي يوتيوب، مستخدم في كل صفحة فيها فلاتر: صف شيبس في سطر واحد
   بيتسحب أفقيًا لما يزيد عن الشاشة، المختار مليان غامق والباقي خفيف بحد
   شعرة، والشريط بيفضل ظاهر فوق والليستة بتتحرك تحته. مفيش لوحة فلاتر
   تانية جانبها — دي السطح الوحيد للفلترة في الصفحة. */

export function FilterStrip({
  children,
  sticky = true,
}: {
  children: ReactNode;
  /** لما يبقى فيه أكتر من شريط في الصفحة، واحد بس بيثبت فوق. */
  sticky?: boolean;
}) {
  const row = (
    <div className="[-ms-overflow-style:none] [scrollbar-width:none] flex flex-nowrap items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden">
      {children}
    </div>
  );
  if (!sticky) return <div className="-mx-1 px-1 py-1">{row}</div>;
  return (
    <div className="sticky top-14 z-20 -mx-1 bg-canvas/95 px-1 py-1 backdrop-blur">{row}</div>
  );
}

export function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 text-micro font-semibold transition-colors cursor-pointer ${
        active ? 'border-brand bg-brand text-brand-ink' : 'border-hair bg-card text-sub hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}
