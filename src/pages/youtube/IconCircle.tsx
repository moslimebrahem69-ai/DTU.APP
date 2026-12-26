import type { LucideIcon } from 'lucide-react';

/* الدايرة اللي بتشيل أيقونة. نفس المقاس ونفس اللون في تاب القنوات وتاب الكورسات،
   عشان التابين يبقوا نظام واحد. */
export function IconCircle({ Icon, className = '' }: { Icon: LucideIcon; className?: string }) {
  return (
    <span
      className={`grid h-14 w-14 shrink-0 place-items-center rounded-full border border-brand-hair bg-brand-tint text-brand ${className}`}
    >
      <Icon className="h-6 w-6" />
    </span>
  );
}
