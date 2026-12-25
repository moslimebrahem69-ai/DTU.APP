// نوع الحصة وشكلها — مصدر واحد للجدول وللرئيسية عشان الاتنين ما يختلفوش.
// الداتا فيها نوعين (lecture / section) + المكان؛ السكشن اللي في معمل بيتسمى «معمل»
// وده اللي بيظهر في الجدول من الأول، فالرئيسية بتقرا من هنا بدل ما تخترع تسمية تانية.

import type { ScheduleItem } from './scheduleData';

export interface SlotKind {
  label: string;
  /** شكل الشارة: خلفية + إطار + لون نص */
  tone: string;
  /** لون النص لوحده، للأسطر المضغوطة */
  ink: string;
  dot: string;
}

/** محاضرة / معمل / سكشن — الشكل بيفرق بينهم من غير ما تقرا الكلام. */
export function slotKind(item: Pick<ScheduleItem, 'type' | 'location'>): SlotKind {
  if (item.type === 'lecture') {
    return {
      label: 'محاضرة',
      tone: 'bg-brand-tint text-brand border-brand-hair',
      ink: 'text-brand',
      dot: 'bg-brand',
    };
  }
  if ((item.location ?? '').includes('معمل')) {
    return {
      label: 'معمل',
      tone: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400',
      ink: 'text-amber-600 dark:text-amber-400',
      dot: 'bg-amber-500',
    };
  }
  return {
    label: 'سكشن',
    tone: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400',
    ink: 'text-emerald-600 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  };
}

/** المكان بيتعرض بس لو بيضيف معلومة: «معمل PLC» جوه حصة PLC تكرار، «معمل ت حاسب ١» مش تكرار. */
export function placeAddsInfo(item: Pick<ScheduleItem, 'course' | 'location'>): boolean {
  const loc = (item.location ?? '').trim();
  if (!loc) return false;
  const bare = loc
    .replace(/^(معمل|مدرج|قاعة|ق)\s+/u, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^ال/u, '');
  const course = item.course.replace(/\s+/g, ' ').trim().replace(/^ال/u, '');
  return bare.toLowerCase() !== course.toLowerCase();
}
