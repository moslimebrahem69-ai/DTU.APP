import { firstName } from './studentProfile';

/* ── السلام على الطالب ────────────────────────────────────────────────────
   سطر واحد للترحيب، بيتقرا من البروفايل: الاسم الأول وصيغة المخاطبة.
   مفيش جندر متسجل = صيغة المذكر (نفس لغة باقي التطبيق)، ومفيش اسم = الترحيب
   من غير اسم. أي شاشة بتسلّم على الطالب بتستخدم الدالة دي، فمش ممكن شاشة
   تقول «منور» وشاشة تقول «نهارك سعيد». */

type Who = { fullName?: string | null; gender?: 'male' | 'female' | null } | null | undefined;

export function greetEngineer(who: Who): string {
  const name = firstName(who?.fullName ?? '');
  const female = who?.gender === 'female';
  const opening = female ? 'منورة يا بشمهندسة' : 'منور يا بشمهندس';
  return name ? `${opening} ${name}` : opening;
}
