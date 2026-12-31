/* ── رسمة سؤال الرسم: دايرة تحكم في السرعة (meter-out) ─────────────────────
   بترسم SVG بنفس رموز ISO 1219 اللي في المحاضرة السادسة والسابعة، عشان
   الطالب يتدرب على «سمّي المكونات» و«اشرح الدايرة» على رسمة نضيفة مش صورة.
   في السؤال بتظهر بأرقام ١–٦، وفي نموذج الإجابة بتظهر بأسماء المكونات.

   الترتيب على الورق: التانك تحت الشمال، المضخة فوقه بتسحب منه وبتدفع في خط
   الضغط، وصمام الأمان على فرع من خط الضغط راجع على التانك. صمام التحكم 4/3
   في النص، و A و B طالعين منه على الأسطوانة فوق يمين، وصمام التحكم في
   التصرف على خط العادم (جهة الذراع) وصمام لا رجوع على التوازي معاه. */

const INK = 'var(--ink)';
const W = 2.4;
const FINE = 1.7;

type Props = {
  mode: 'identify' | 'answer';
  labels: string[];
  caption?: string;
};

function Num({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={8.5} fill="var(--brand)" stroke="var(--brand)" strokeWidth="1.4" />
      <text x={x} y={y + 3.6} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
        {n}
      </text>
    </g>
  );
}

/* نقطة وصل: أي تفرّع لازم يتعلّم بنقطة */
function Dot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={2.8} fill={INK} />;
}

/* رأس سهم على مسار، في نقطة النهاية، والاتجاه (dx,dy) */
function Head({ x, y, dx, dy }: { x: number; y: number; dx: number; dy: number }) {
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  const s = 4.6;
  const w = s * 0.62;
  return (
    <path
      d={`M${x - ux * s - uy * w} ${y - uy * s + ux * w} L${x} ${y} L${x - ux * s + uy * w} ${y - uy * s - ux * w}`}
      stroke={INK}
      strokeWidth={FINE}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export function MeterOutCircuit({ mode, labels, caption }: Props) {
  const spots: Array<[number, number]> = [
    [88, 282], // 1 التانك
    [24, 246], // 2 المضخة والموتور
    [120, 222], // 3 صمام الأمان
    [106, 128], // 4 صمام التحكم 4/3
    [258, 112], // 5 صمام التحكم في التصرف
    [158, 44], // 6 الأسطوانة
  ];

  return (
    <figure className="mt-2 rounded-xl border border-hair bg-canvas p-1.5">
      <svg
        viewBox="8 18 300 280"
        className="h-auto w-full"
        role="img"
        aria-label="meter-out speed control circuit"
      >
        <g stroke={INK} strokeWidth={W} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 1 — التانك: مكعب مفتوح من فوق، وخط سطح الزيت جواه */}
          <path d="M22 262 V290 H70 V262" />
          <path d="M22 270 H70" strokeWidth={FINE} />

          {/* 2 — المضخة (دايرة بسهم طالع) والموتور (دايرة M) */}
          <circle cx={26} cy={222} r={9} />
          <circle cx={48} cy={222} r={13} />
          <path d="M48 212 L41 228 L55 228 Z" fill={INK} strokeWidth={1} />

          {/* المضخة بتسحب من التانك */}
          <path d="M48 235 V278" />

          {/* خط الضغط: من المضخة لـ P */}
          <path d="M48 209 V200 H154 V182" />

          {/* 3 — صمام الأمان: على فرع من خط الضغط، وراجع على التانك */}
          <path d="M91 200 V205" />
          <path d="M91 231 V246" />
          <rect x={78} y={205} width={26} height={26} />
          {/* السوسته (الضبط) والقافل على مقعده */}
          <path d="M84 209 l-2.5 2 l5 3 l-5 3 l5 3 l-2.5 2" strokeWidth={FINE} />
          <path d="M94 209 V224" strokeWidth={FINE} />
          <Head x={94} y={226} dx={0} dy={1} />
          <path d="M88 226 H100" strokeWidth={FINE} />

          {/* 4 — صمام تحكم في الاتجاه 4/3 */}
          <rect x={124} y={148} width={26} height={34} />
          <rect x={150} y={148} width={26} height={34} />
          <rect x={176} y={148} width={26} height={34} />
          {/* الوضع الشمال: P→A و B→T (طلوع) */}
          <path d="M128 178 V156" strokeWidth={FINE} />
          <Head x={128} y={152} dx={0} dy={-1} />
          <path d="M144 156 V174" strokeWidth={FINE} />
          <Head x={144} y={178} dx={0} dy={1} />
          {/* النص: الأربع فتحات مقفولة */}
          <path d="M154 148 V154 M150 154 H158" strokeWidth={FINE} />
          <path d="M170 148 V154 M166 154 H174" strokeWidth={FINE} />
          <path d="M154 182 V176 M150 176 H158" strokeWidth={FINE} />
          <path d="M170 182 V176 M166 176 H174" strokeWidth={FINE} />
          {/* الوضع اليمين: P→B و A→T (رجوع) */}
          <path d="M180 178 L193 156" strokeWidth={FINE} />
          <Head x={196} y={152} dx={1} dy={-1} />
          <path d="M180 156 L193 178" strokeWidth={FINE} />
          <Head x={196} y={182} dx={1} dy={1} />
          {/* ترجيع بسوسته على الشمال */}
          <path d="M124 165 H120" strokeWidth={FINE} />
          <path d="M120 165 l-1.5 -3 l-3 6 l-3 -6 l-3 6 l-1.5 -3" strokeWidth={FINE} />
          <path d="M108 158 V172" strokeWidth={FINE} />
          {/* ذراع التشغيل على اليمين */}
          <path d="M202 165 H208" strokeWidth={FINE} />
          <path d="M208 159 V171" strokeWidth={FINE} />

          {/* A: من الصمام لجهة الغطاء */}
          <path d="M154 148 V110 H192 V76" />
          {/* B: من الصمام لجهة الذراع، وعليه صمام التحكم في التصرف */}
          <path d="M170 148 V132 H214" />
          <path d="M242 132 H248 V76" />

          {/* 5 — صمام تحكم في التصرف باتجاه واحد (meter-out) على العادم */}
          <rect x={214} y={118} width={28} height={28} />
          {/* الخانق */}
          <path d="M214 132 H221" strokeWidth={FINE} />
          <path d="M221 123 Q229 132 221 141" strokeWidth={FINE} />
          <path d="M235 123 Q227 132 235 141" strokeWidth={FINE} />
          <path d="M235 132 H242" strokeWidth={FINE} />
          {/* صمام لا رجوع على التوازي: بيعدّي الزيت للأسطوانة حر */}
          <path d="M214 132 V160 H220" strokeWidth={FINE} />
          <path d="M232 160 H242 V132" strokeWidth={FINE} />
          <path d="M220 151 V169" strokeWidth={FINE} />
          <circle cx={224.5} cy={160} r={4} fill={INK} stroke="none" />
          <Head x={240} y={160} dx={1} dy={0} />

          {/* 6 — أسطوانة مزدوجة المفعول: الغطاء شمال، والذراع طالعة يمين */}
          <rect x={176} y={26} width={90} height={50} />
          <rect x={219} y={26} width={6} height={50} fill={INK} stroke="none" />
          <path d="M222 51 H300" strokeWidth={3} />

          {/* عادم صمام التحكم راجع على التانك */}
          <path d="M170 182 V246 H58 V270" />

          {/* نقاط الوصل */}
          <Dot x={91} y={200} />
          <Dot x={91} y={246} />
        </g>

        {/* حروف الأطراف */}
        <g fill={INK} fontSize="9.5" fontWeight="700">
          <text x={149} y={138} textAnchor="end">A</text>
          <text x={175} y={138} textAnchor="start">B</text>
          <text x={149} y={197} textAnchor="end">P</text>
          <text x={175} y={197} textAnchor="start">T</text>
        </g>

        {/* M جوه دايرة الموتور */}
        <text x={26} y={225.5} textAnchor="middle" fontSize="9" fontWeight="700" fill={INK}>
          M
        </text>

        {/* الترقيم أو الأسماء */}
        {spots.map(([x, y], i) => (
          <Num key={i} x={x} y={y} n={i + 1} />
        ))}
      </svg>
      {mode === 'answer' && (
        <ol dir="ltr" className="mt-1.5 grid grid-cols-1 gap-1 px-1 text-left sm:grid-cols-2">
          {labels.map((label, i) => (
            <li key={i} dir="ltr" className="flex items-center gap-1.5">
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
