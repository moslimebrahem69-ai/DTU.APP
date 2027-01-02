/* علامة DTU في الهيدر.
   الاتجاه المختار: دايرة ذهبية بحلقة بتمر مرة واحدة عند فتح التطبيق وبعدها
   تثبت. الحلقة بتتحرك بـ transform بس، وحجم العلامة ثابت، فمفيش أي قفزة في
   الشريط لما الحركة تخلص. اللي مفعّل عنده تقليل الحركة بيشوف الحلقة ساكنة
   على وضعها النهائي من غير أي لفة. */

type Variant = 'ring' | 'tile';

/* بدّل الكلمة دي لـ 'tile' عشان تشوف الاتجاه التالت (مربع بتقويس الكروت
   وD متقطّعة من جواه) — مفيش أي حاجة تانية تتغير. */
const BRAND_VARIANT: Variant = 'ring';

export function BrandMark({ variant = BRAND_VARIANT }: { variant?: Variant }) {
  if (variant === 'tile') {
    return (
      <span className="brand-tile" aria-hidden>
        <span className="brand-tile__d" />
      </span>
    );
  }
  return (
    <span className="brand-mark" aria-hidden>
      <span className="brand-mark__ring" />
      <span className="brand-mark__sweep" />
      <span className="brand-mark__core">D</span>
    </span>
  );
}
