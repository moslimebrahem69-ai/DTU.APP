import { useEffect, useRef, useState } from 'react';

/** مدة القلبة الكاملة: النص الأول بينزل في 140ms والتاني بيدخل في 140ms. */
const FLIP_MS = 280;

type Half = 'top' | 'bottom';

/** نص نصف الكارت: بنقص الكارت نصين عند الخط بالظبط، وبنزحزح الرقم
 *  جوه النص التاني عشان يبان النص التحتاني منه. */
function HalfFace({ digit, half, className = '' }: { digit: string; half: Half; className?: string }) {
  return (
    <div className={`fc-half ${half === 'top' ? 'fc-top' : 'fc-bottom'} ${className}`}>
      <span
        className="fc-glyph"
        style={half === 'top' ? { top: 0 } : { top: '-100%' }}
      >
        {digit}
      </span>
    </div>
  );
}

/** رقم واحد بقلبة ورقية حقيقية: نص ثابت فوق، نص ثابت تحت، وشرحتين
 *  بيلفوا حوالين الخط اللي في نص الكارت بالظبط. */
function FlipDigit({ digit }: { digit: string }) {
  const [shown, setShown] = useState(digit);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [flipKey, setFlipKey] = useState(0);
  const shownRef = useRef(digit);

  useEffect(() => {
    if (digit === shownRef.current) return;
    setLeaving(shownRef.current);
    setShown(digit);
    shownRef.current = digit;
    setFlipKey((k) => k + 1);
    const id = window.setTimeout(() => setLeaving(null), FLIP_MS);
    return () => window.clearTimeout(id);
  }, [digit]);

  const flipping = leaving !== null;

  return (
    <div className={`fc-card ${flipping ? 'is-flipping' : ''}`} aria-hidden="true">
      {/* النص العلوي الثابت: الرقم الجديد، مستخبي تحت الشرحة النازلة */}
      <HalfFace digit={shown} half="top" className="fc-static-top" />

      {/* النص السفلي الثابت: الرقم القديم لحد ما الشرحة الجديدة توصل */}
      <HalfFace digit={flipping ? (leaving as string) : shown} half="bottom" className="fc-static-bottom" />

      {flipping && (
        <>
          {/* الشرحة النازلة: نص الرقم القديم، بتلف على المفصلة اللي في النص */}
          <div key={`fall-${flipKey}`} className="fc-flap fc-flap-fall">
            <HalfFace digit={leaving as string} half="top" />
          </div>

          {/* الشرحة الداخلة: نص الرقم الجديد، جاية من فوق المفصلة */}
          <div key={`rise-${flipKey}`} className="fc-flap fc-flap-rise">
            <HalfFace digit={shown} half="bottom" />
          </div>

          {/* ظل بيتكوّن تحت الشرحة وهي نازلة */}
          <div key={`shade-${flipKey}`} className="fc-shade" />
        </>
      )}

      {flipping && <div className="fc-seam" />}
    </div>
  );
}

/** ساعة ورقية: «25:00» بتبقى كروت، وكل رقم بيتقلب لوحده لما بيتغير بس. */
export function FlipClock({
  value,
  className = '',
  style,
}: {
  value: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const groups = value.split(':');

  return (
    <div className={`fc-clock ${className}`} style={style} dir="ltr" aria-label={value} role="timer">
      {groups.map((group, gi) => (
        <div key={gi} className="flex items-center">
          {gi > 0 && (
            <span className="fc-colon" aria-hidden="true">
              :
            </span>
          )}
          <div className="flex gap-[0.14em]">
            {group.split('').map((digit, di) => (
              <FlipDigit key={di} digit={digit} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
