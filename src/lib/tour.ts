/* أول ما طالب جديد يفتح المنصة: حنكش بيرحب بيه وبيشرحله المنصة كلها مرة واحدة.
   العلم مربوط بالبروفايل نفسه (وقت حفظه)، فلو طالب تاني سجّل على نفس الجهاز
   بيشوف الجولة من الأول. */

export const TOUR_KEY = 'dtu-hankash-tour-v1';

export function tourDone(profileSavedAt?: string): boolean {
  try {
    const saved = localStorage.getItem(TOUR_KEY);
    if (!saved) return false;
    return saved === (profileSavedAt || 'done');
  } catch {
    return true; /* مش قادرين نقرا: منعملش جولة أحسن من إنها تتكرر كل مرة */
  }
}

export function markTourDone(profileSavedAt?: string): void {
  try {
    localStorage.setItem(TOUR_KEY, profileSavedAt || 'done');
  } catch {
    /* مش مشكلة: هيعيدها المرة الجاية */
  }
}
