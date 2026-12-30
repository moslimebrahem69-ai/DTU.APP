// ── تصنيف نتيجة إرسال البوش ─────────────────────────────────────────────────
// خدمة البوش بترجّع كود لكل اشتراك. الكود بيقول هل الاشتراك ده ميت خلاص
// (يتشال من الجدول) ولا المشكلة مؤقتة (يتساب ونعيد عليه بعدين).
//
// 404/410: الاشتراك نفسه انتهى (الطالب شال التطبيق أو مسح بياناته).
// 400/403: الاشتراك اتعمل بمفتاح تاني غير اللي بنبعت بيه، فمستحيل يشتغل
//          معانا تاني. ده بالظبط اللي بيحصل لما مفتاح VAPID يتغيّر.
// 429 و5xx وأي حاجة تانية: مزنوقة أو مشكلة عند الخدمة نفسها — يتساب.
export const DEAD_STATUSES = [400, 403, 404, 410];

export function isDeadStatus(statusCode) {
  return DEAD_STATUSES.includes(Number(statusCode));
}

/**
 * بنشيل الاشتراكات الميتة بس لو الإرسال نفسه شغال (فيه واحد وصل على الأقل).
 * لو ولا واحد وصل، يبقى الغالب إن المشكلة عندنا (مفتاح السيرفر مثلاً) مش عند
 * الأجهزة، وساعتها مسح الجدول كله هيبقى غلط.
 */
export function endpointsToPrune(deadEndpoints, sent) {
  if (!sent || sent < 1) return [];
  return deadEndpoints;
}

/** عدّاد بالأكواد عشان الأدمن يعرف سبب الفشل من غير ما يفتح لوج. */
export function countByStatus(failures) {
  const codes = {};
  for (const failure of failures) {
    const code = Number(failure && failure.statusCode) || 0;
    codes[code] = (codes[code] || 0) + 1;
  }
  return codes;
}
