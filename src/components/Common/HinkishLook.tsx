import { type LookId } from '../../lib/rewards';

/* ── زينة حنكش ──────────────────────────────────────────────────────────
   مفيش رسم جديد: الرسمة الأصلية هي هي، والزينة بتركب فوقها في نفس المكان.
   إحداثيات نسبة من صندوق الصورة، ومجموعتين: «جسم» للرسمة الكاملة اللي
   واقف فيها على الرئيسية، و«وش» للأفاتار المقصوص على الراس في الشات والبابل. */

const GOLD = '#C6A03C';
const GOLD_SOFT = '#E3C87F';
const NAVY = '#0A1730';

type Frame = 'body' | 'head';

function Accessory({ look, frame }: { look: LookId; frame: Frame }) {
  const head = frame === 'head';
  switch (look) {
    case 'glasses':
      return head ? (
        <g fill="none" stroke={GOLD_SOFT} strokeWidth="2.4" strokeLinecap="round">
          {/* عدستين رفيعين على العينين بالظبط، والدراعات رايحة على جنب الراس */}
          <rect x="24" y="53" width="19" height="15" rx="6" fill="rgba(198,160,60,0.10)" />
          <rect x="57" y="53" width="19" height="15" rx="6" fill="rgba(198,160,60,0.10)" />
          <path d="M43 60 Q50 56 57 60" />
          <path d="M24 57 L11 51" />
          <path d="M76 57 L89 51" />
        </g>
      ) : (
        <g fill="none" stroke={GOLD_SOFT} strokeWidth="1.9" strokeLinecap="round">
          <rect x="32" y="42" width="14" height="12" rx="4.5" fill="rgba(198,160,60,0.10)" />
          <rect x="54" y="42" width="14" height="12" rx="4.5" fill="rgba(198,160,60,0.10)" />
          <path d="M46 47 Q50 44.5 54 47" />
          <path d="M32 46 L23 42" />
          <path d="M68 46 L77 42" />
        </g>
      );
    case 'cap':
      return head ? (
        <g>
          <rect x="26" y="16" width="48" height="12" rx="4" fill={NAVY} stroke={GOLD} strokeWidth="2" />
          <polygon points="50,-2 96,16 50,34 4,16" fill={NAVY} stroke={GOLD_SOFT} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M96 16 L99 36" stroke={GOLD_SOFT} strokeWidth="3" strokeLinecap="round" />
          <circle cx="99" cy="40" r="4" fill={GOLD} />
        </g>
      ) : (
        <g>
          <rect x="34" y="19" width="32" height="10" rx="3" fill={NAVY} stroke={GOLD} strokeWidth="1.5" />
          <polygon points="50,0 84,14 50,28 16,14" fill={NAVY} stroke={GOLD_SOFT} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M84 14 L86 30" stroke={GOLD_SOFT} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="86" cy="33" r="3" fill={GOLD} />
        </g>
      );
    case 'headphones':
      return head ? (
        <g>
          <path d="M10 46 C10 2 90 2 90 46" stroke={GOLD} strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="-2" y="38" width="20" height="30" rx="10" fill={NAVY} stroke={GOLD_SOFT} strokeWidth="2.6" />
          <rect x="82" y="38" width="20" height="30" rx="10" fill={NAVY} stroke={GOLD_SOFT} strokeWidth="2.6" />
        </g>
      ) : (
        <g>
          <path d="M18 40 C18 14 82 14 82 40" stroke={GOLD} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <rect x="8" y="34" width="15" height="22" rx="7" fill={NAVY} stroke={GOLD_SOFT} strokeWidth="2" />
          <rect x="77" y="34" width="15" height="22" rx="7" fill={NAVY} stroke={GOLD_SOFT} strokeWidth="2" />
        </g>
      );
    case 'crown':
      return head ? (
        <g>
          <polygon points="16,22 16,0 34,14 50,-6 66,14 84,0 84,22" fill={GOLD} stroke={GOLD_SOFT} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="16" cy="-2" r="3.4" fill={GOLD_SOFT} />
          <circle cx="50" cy="-8" r="3.6" fill={GOLD_SOFT} />
          <circle cx="84" cy="-2" r="3.4" fill={GOLD_SOFT} />
        </g>
      ) : (
        <g>
          <polygon points="26,24 26,8 38,17 50,4 62,17 74,8 74,24" fill={GOLD} stroke={GOLD_SOFT} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="26" cy="7" r="2.6" fill={GOLD_SOFT} />
          <circle cx="50" cy="3" r="2.8" fill={GOLD_SOFT} />
          <circle cx="74" cy="7" r="2.6" fill={GOLD_SOFT} />
        </g>
      );
    case 'halo':
      return head ? (
        <g>
          <ellipse cx="50" cy="4" rx="34" ry="8" fill="none" stroke={GOLD_SOFT} strokeWidth="4" />
          <ellipse cx="50" cy="4" rx="34" ry="8" fill="none" stroke={GOLD} strokeWidth="1.2" opacity="0.7" />
        </g>
      ) : (
        <g>
          <ellipse cx="50" cy="9" rx="25" ry="6" fill="none" stroke={GOLD_SOFT} strokeWidth="3.2" />
          <ellipse cx="50" cy="9" rx="25" ry="6" fill="none" stroke={GOLD} strokeWidth="1" opacity="0.7" />
        </g>
      );
    default:
      return null;
  }
}

/** طبقة الزينة: بتتحط جوّه حاوية `relative` بنفس مقاس صورة حنكش. */
export function HinkishLookLayer({
  look,
  frame = 'body',
  flip = 1,
  className = '',
}: {
  look: LookId;
  frame?: Frame;
  flip?: number;
  className?: string;
}) {
  if (look === 'classic') return null;
  return (
    <svg
      viewBox={frame === 'head' ? '0 0 100 100' : '0 0 100 125'}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${className}`}
      preserveAspectRatio="none"
      style={flip === -1 ? { transform: 'scaleX(-1)' } : undefined}
    >
      <Accessory look={look} frame={frame} />
    </svg>
  );
}
