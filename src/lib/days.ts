/* عدّاد الأيام: الرقم بيظهر دايماً — مفيش «فاضل يوم» ولا «بكرة» في عدّاد.
   النهاردة بس هي اللي بتبدأ بكلمة، والماضي بيتكتب زي ما هو عند صاحبه. */
export function dayUnit(n: number): string {
  return n === 1 ? 'يوم' : 'أيام';
}

/** «النهاردة» أو «فاضل 4 أيام» — الرقم لاتيني وواحد في كل الشاشات. */
export function daysLeftLabel(n: number): string {
  if (n <= 0) return 'النهاردة';
  return `فاضل ${n} ${dayUnit(n)}`;
}

/** نفس العدّاد لما الجملة بتكمل بعده: «فاضل 2 أيام على امتحانها». */
export function daysLeftPhrase(n: number, after: string): string {
  if (n <= 0) return after.replace(/^ /, '');
  return `فاضل ${n} ${dayUnit(n)} ${after}`.trim();
}
