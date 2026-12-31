/* ── رسمة سؤال الرسم: دايرة تحكم في السرعة (meter-out) ─────────────────────
   بترسم SVG بنفس رموز ISO 1219 اللي في المحاضرة السادسة والسابعة، عشان
   الطالب يتدرب على «سمّي المكونات» و«اشرح الدايرة» على رسمة نضيفة مش صورة.
   في السؤال بتظهر بأرقام ١–٦، وفي نموذج الإجابة بتظهر بأسماء المكونات. */

const INK = 'var(--ink)';
const W = 2.2;

type Props = {
  mode: 'identify' | 'answer';
  labels: string[];
  caption?: string;
};

function Num({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={8} fill="var(--brand)" stroke="var(--brand)" strokeWidth="1.4" />
      <text
        x={x}
        y={y + 3.4}
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill="#FFFFFF"
      >
        {n}
      </text>
    </g>
  );
}

export function MeterOutCircuit({ mode, labels, caption }: Props) {
  const spots: Array<[number, number]> = [
    [66, 228],
    [14, 156],
    [106, 148],
    [191, 134],
    [235, 80],
    [299, 74],
  ];

  return (
    <figure className="mt-2 rounded-xl border border-hair bg-canvas p-2">
      <svg viewBox="0 0 352 244" className="h-auto w-full" role="img" aria-label="meter-out speed control circuit">
        {/* الخزان */}
        <g stroke={INK} strokeWidth={W} fill="none" strokeLinecap="round">
          <path d="M8 215 V232 H64 V215" />
        </g>

        {/* المضخة والموتور */}
        <circle cx={10} cy={180} r={7} stroke={INK} strokeWidth={W} fill="none" />
        <text x={10} y={183} textAnchor="middle" fontSize="8" fontWeight="700" fill={INK}>
          M
        </text>
        <line x1={17} y1={180} x2={18} y2={180} stroke={INK} strokeWidth={W} />
        <circle cx={30} cy={180} r={12} stroke={INK} strokeWidth={W} fill="none" />
        <path d="M30 171 L24 187 L36 187 Z" fill={INK} stroke={INK} strokeWidth="1" />
        <line x1={30} y1={215} x2={30} y2={192} stroke={INK} strokeWidth={W} />

        {/* خط الضغط */}
        <path d="M30 168 V120 H180" stroke={INK} strokeWidth={W} fill="none" strokeLinejoin="round" />

        {/* صمام الأمان */}
        <rect x={76} y={132} width={24} height={24} stroke={INK} strokeWidth={W} fill="none" />
        <path d="M88 152 V136 M84 140 L88 136 L92 140" stroke={INK} strokeWidth="1.6" fill="none" />
        <path d="M78 146 h3 l2 -3 l3 6 l3 -6 l3 6 l2 -3 h3" stroke={INK} strokeWidth="1.4" fill="none" />
        <line x1={88} y1={120} x2={88} y2={132} stroke={INK} strokeWidth={W} />
        <path d="M88 156 V205 H50 V215" stroke={INK} strokeWidth={W} fill="none" strokeLinejoin="round" />

        {/* صمام 4/3 */}
        <rect x={140} y={70} width={34} height={50} stroke={INK} strokeWidth={W} fill="none" />
        <rect x={174} y={70} width={34} height={50} stroke={INK} strokeWidth={W} fill="none" />
        <rect x={208} y={70} width={34} height={50} stroke={INK} strokeWidth={W} fill="none" />
        {/* الوسط: P إلى T و A و B مقفولين (tandem) */}
        <path d="M180 118 V96 H196 V70" stroke={INK} strokeWidth="1.6" fill="none" />
        <path d="M174 78 H190 M208 78 H224" stroke={INK} strokeWidth="1.6" />
        <path d="M176 86 L184 86 M214 86 L222 86" stroke={INK} strokeWidth="1.6" />
        {/* ذراع التشغيل */}
        <path d="M191 70 V58 M185 58 H197" stroke={INK} strokeWidth={W} fill="none" />
        {/* أطراف الصمام */}
        <line x1={172} y1={70} x2={172} y2={30} stroke={INK} strokeWidth={W} />
        <line x1={210} y1={70} x2={210} y2={52} stroke={INK} strokeWidth={W} />
        <line x1={180} y1={120} x2={180} y2={120} stroke={INK} strokeWidth={W} />
        <path d="M202 120 V205 H50" stroke={INK} strokeWidth={W} fill="none" strokeLinejoin="round" />

        {/* خط A للأسطوانة */}
        <path d="M172 30 H268" stroke={INK} strokeWidth={W} fill="none" />

        {/* صمام تحكم في التصرف باتجاه واحد على خط العادم */}
        <rect x={222} y={39} width={26} height={26} stroke={INK} strokeWidth={W} fill="none" />
        <path d="M225 52 Q234 42 243 52" stroke={INK} strokeWidth="1.6" fill="none" />
        <path d="M225 52 Q234 62 243 52" stroke={INK} strokeWidth="1.6" fill="none" />
        <path d="M226 62 L242 42 M242 42 L236 43 M242 42 L241 48" stroke={INK} strokeWidth="1.4" fill="none" />
        <path d="M222 65 V72 H248 V65" stroke={INK} strokeWidth="1.4" fill="none" />
        <circle cx={235} cy={68} r={2.6} stroke={INK} strokeWidth="1.3" fill="none" />
        <line x1={210} y1={52} x2={222} y2={52} stroke={INK} strokeWidth={W} />
        <line x1={248} y1={52} x2={268} y2={52} stroke={INK} strokeWidth={W} />

        {/* الأسطوانة */}
        <rect x={268} y={18} width={62} height={46} stroke={INK} strokeWidth={W} fill="none" />
        <line x1={298} y1={18} x2={298} y2={64} stroke={INK} strokeWidth="3" />
        <line x1={298} y1={41} x2={344} y2={41} stroke={INK} strokeWidth={W} />
        <line x1={268} y1={30} x2={268} y2={30} stroke={INK} strokeWidth={W} />
        <line x1={268} y1={52} x2={268} y2={52} stroke={INK} strokeWidth={W} />

        {/* الترقيم أو الأسماء */}
        {spots.map(([x, y], i) => (
          <Num key={i} x={x} y={y} n={i + 1} />
        ))}
      </svg>
      {mode === 'answer' && (
        <ol className="mt-1.5 grid grid-cols-1 gap-1 px-1 sm:grid-cols-2">
          {labels.map((label, i) => (
            <li key={i} className="flex items-center gap-1.5">
              <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-tint text-[9px] font-bold text-brand tnum">
                {i + 1}
              </span>
              <span dir="ltr" className="text-start text-micro font-semibold text-ink">
                {label}
              </span>
            </li>
          ))}
        </ol>
      )}
      {caption && (
        <figcaption className="mt-1 px-1 text-center text-micro leading-relaxed text-muted-ink">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
