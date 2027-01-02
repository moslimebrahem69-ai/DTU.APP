/* ── رسمة سؤال الرسم: دايرة تحكم في السرعة (meter-out) ─────────────────────
   رسمة ISO 1219 على شبكة ثابتة، عشان الطالب يتدرب على «سمّي المكونات»
   و«اشرح الدايرة» على رسمة نضيفة مش صورة.

   الشبكة: كل الرموز بأحجام ثابتة (صمام 32×32، أسطوانة 100×50، مضخة r16،
   تانك 56×26، صمام تحكم في التصرف 40×40، صمام أمان 30×30)، والترقيم 1–6
   على الرسمة، والأسماء في نموذج الإجابة.

   الترتيب: التانك تحت الشمال، المضخة فوقه بتسحب منه وبتدفع في خط الضغط،
   وصمام الأمان على فرع من خط الضغط راجع على خط العادم. صمام 4/3 في النص،
   و A طالع منه على طول على جهة الغطاء، و B على جهة الذراع وعليه صمام
   التحكم في التصرف (خانق + صمام لا رجوع على التوازي) — meter-out. */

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
      <circle cx={x} cy={y} r={9} fill="var(--brand)" stroke="var(--brand)" strokeWidth="1.4" />
      <text x={x} y={y + 3.6} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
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
function Head({ x, y, dx, dy, s = 4.8 }: { x: number; y: number; dx: number; dy: number; s?: number }) {
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  const w = s * 0.6;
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
    [112, 322], // 1 التانك
    [22, 248], // 2 المضخة والموتور
    [164, 268], // 3 صمام الأمان
    [120, 186], // 4 صمام التحكم 4/3
    [252, 126], // 5 صمام التحكم في التصرف
    [140, 58], // 6 الأسطوانة
  ];

  /* أطراف كل مظروف في صمام 4/3: (يسار، يمين) */
  const envs = [134, 166, 198];

  return (
    <figure className="mt-2 rounded-xl border border-hair bg-canvas p-1.5">
      <svg
        viewBox="8 32 292 308"
        className="h-auto w-full"
        role="img"
        aria-label="meter-out speed control circuit"
      >
        <g stroke={INK} strokeWidth={W} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* 1 — التانك: مكعب مفتوح من فوق، وخط سطح الزيت جواه */}
          <path d="M40 306 V332 H100 V306" />
          <path d="M40 314 H100" strokeWidth={FINE} />

          {/* 2 — المضخة (دايرة بسهم طالع) والموتور (دايرة M) */}
          <circle cx={38} cy={272} r={10} />
          <circle cx={64} cy={272} r={16} />
          <path d="M64 259 L55 279 L73 279 Z" fill={INK} strokeWidth={1} />

          {/* المضخة بتسحب من التانك */}
          <path d="M64 288 V326" />

          {/* خط الضغط: من المضخة لـ P */}
          <path d="M64 256 V244 H176 V232" />

          {/* 3 — صمام الأمان: على فرع من خط الضغط، وراجع على خط العادم.
                 مقفول في الوضع العادي: القافل بعيد عن مقعده، والسوسته
                 برّه الصندوق على جهة الضبط بتزنّه على المقعد. */}
          <path d="M88 244 V269 H100" />
          <path d="M117 286 V300" />
          <rect x={100} y={252} width={34} height={34} />
          {/* المدخل لحد المقعد */}
          <path d="M100 269 H109" strokeWidth={FINE} />
          {/* المقعد */}
          <path d="M113 259 V279" strokeWidth={FINE} />
          {/* القافل: سهم لسّه ما لمسش المقعد، والسوسته برّه على جهة الضبط */}
          <path d="M126 269 H117" strokeWidth={FINE} />
          <Head x={116} y={269} dx={-1} dy={0} />
          <path d="M126 269 H134" strokeWidth={FINE} />
          <path d="M134 269 l2 -3 l3 6 l3 -6 l3 6 l2 -3" strokeWidth={FINE} />
          <path d="M150 261 V277" strokeWidth={FINE} />
          {/* مخرج الزيت بعد المقعد */}
          <path d="M113 279 H117 V286" strokeWidth={FINE} />

          {/* 4 — صمام تحكم في الاتجاه 4/3: تلات مظاريف 32×32، وكل مظروف
                 ليه أطراف قصيرة على حدّه العلوي والسفلي */}
          <rect x={envs[0]} y={200} width={32} height={32} />
          <rect x={envs[1]} y={200} width={32} height={32} />
          <rect x={envs[2]} y={200} width={32} height={32} />
          {/* أطراف المظروف الشمال (P→A و B→T) */}
          <path d="M144 200 V206 M156 200 V206 M144 232 V226 M156 232 V226" strokeWidth={FINE} />
          {/* أطراف المظروف النص: الأربعة مقفولين عند الأطراف */}
          <path d="M176 200 V206 M172 206 H180" strokeWidth={FINE} />
          <path d="M188 200 V206 M184 206 H192" strokeWidth={FINE} />
          <path d="M176 232 V226 M172 226 H180" strokeWidth={FINE} />
          <path d="M188 232 V226 M184 226 H192" strokeWidth={FINE} />
          {/* أطراف المظروف اليمين (P→B و A→T) */}
          <path d="M208 200 V206 M220 200 V206 M208 232 V226 M220 232 V226" strokeWidth={FINE} />
          {/* الشمال: P→A (سهم لفوق) و B→T (سهم لتحت) */}
          <path d="M144 224 V209" strokeWidth={FINE} />
          <Head x={144} y={207} dx={0} dy={-1} />
          <path d="M156 208 V223" strokeWidth={FINE} />
          <Head x={156} y={225} dx={0} dy={1} />
          {/* اليمين: P→B و A→T */}
          <path d="M208 224 L218 210" strokeWidth={FINE} />
          <Head x={220} y={207} dx={1} dy={-1} />
          <path d="M208 208 L218 222" strokeWidth={FINE} />
          <Head x={220} y={225} dx={1} dy={1} />
          {/* ترجيع بسوسته على الشمال */}
          <path d="M134 216 H128" strokeWidth={FINE} />
          <path d="M128 216 l-2 -3 l-3 6 l-3 -6 l-3 6 l-2 -3" strokeWidth={FINE} />
          <path d="M115 208 V224" strokeWidth={FINE} />
          {/* ذراع التشغيل على اليمين */}
          <path d="M230 216 H238" strokeWidth={FINE} />
          <path d="M238 209 V223" strokeWidth={FINE} />

          {/* A: من حدّ المظروف النص لجهة الغطاء، على طول واحد */}
          <path d="M176 200 V98" />
          {/* B: من المظروف لجهة الذراع، وعليه صمام التحكم في التصرف */}
          <path d="M188 200 V150 H196" />
          <path d="M236 150 V98" />

          {/* 5 — صمام تحكم في التصرف باتجاه واحد على خط العادم:
                 صندوق واحد بمسارين على التوازي، الخانق فوق وصمام
                 لا رجوع تحت. الزيت الخارج من الأسطوانة (يمين لشمال)
                 بيعدّي على الخانق، والراجع (شمال ليمين) بيفتح الصمام. */}
          <rect x={196} y={130} width={40} height={40} />
          {/* تفرّع المدخل لمسارين */}
          <path d="M196 150 H202 V140 H214" strokeWidth={FINE} />
          <path d="M202 150 V160 H212" strokeWidth={FINE} />
          {/* الخانق (قابل للضبط) */}
          <path d="M214 134 Q220 140 214 146" strokeWidth={FINE} />
          <path d="M224 134 Q218 140 224 146" strokeWidth={FINE} />
          <path d="M224 140 H230 V150 H236" strokeWidth={FINE} />
          <path d="M212 145 L225 134" strokeWidth={1.4} />
          <Head x={226} y={133} dx={1} dy={-1} s={4} />
          {/* صمام لا رجوع: كورة قاعدة على مقعدها، والمسار الحر لليمين.
                 الكورة على الجهة اللي الزيت الخارج جاي منها، فالعادم
                 بيتقفل عليها وبيعدّي على الخانق. */}
          <path d="M202 160 H210" strokeWidth={FINE} />
          <path d="M210 151 V169" strokeWidth={FINE} />
          <circle cx={214} cy={160} r={3.8} fill={INK} stroke="none" />
          <path d="M218 160 H230" strokeWidth={FINE} />
          <Head x={229} y={160} dx={1} dy={0} s={4} />

          {/* 6 — أسطوانة مزدوجة المفعول: الغطاء شمال، والذراع طالعة يمين */}
          <rect x={156} y={40} width={100} height={50} />
          <rect x={203} y={40} width={6} height={50} fill={INK} stroke="none" />
          <path d="M206 65 H296" strokeWidth={3} />
          <path d="M176 90 V98" strokeWidth={FINE} />
          <path d="M236 90 V98" strokeWidth={FINE} />

          {/* عادم الصمام راجع على التانك */}
          <path d="M188 232 V300 H84 V326" />

          {/* نقاط الوصل */}
          <Dot x={88} y={244} />
          <Dot x={117} y={300} />
        </g>

        {/* حروف الأطراف، برّه الجسم وجنب خطها */}
        <g fill={INK} fontSize="11" fontWeight="700">
          <text x={172} y={194} textAnchor="end">A</text>
          <text x={192} y={194} textAnchor="start">B</text>
          <text x={172} y={240} textAnchor="end">P</text>
          <text x={192} y={240} textAnchor="start">T</text>
        </g>

        {/* M جوه دايرة الموتور */}
        <text x={38} y={275.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={INK}>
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
