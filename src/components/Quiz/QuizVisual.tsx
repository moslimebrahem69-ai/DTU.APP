import type { QuizVisual } from '../../data/quizzes/types';

/* ── رموز الكويز بترسم SVG ──────────────────────────────────────────────────
   الأسئلة اللي أصلها صورة في الفورم (مالمس، كويل، دايرة منطقية) بتترسم هنا
   خطوط صافية، فبتفضل واضحة على شاشة صغيرة وبتوفر تحميل صور. كل الرسم LTR
   حتى جوه واجهة عربية: المخطط السلمي نفسه بيتقرا من الشمال لليمين. */

const STROKE = 'var(--ink)';

function NoContact({ closed }: { closed?: boolean }) {
  return (
    <svg viewBox="0 0 140 60" className="h-[62px] w-[150px]" role="img" aria-label="ladder contact symbol">
      <line x1="6" y1="30" x2="58" y2="30" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="82" y1="30" x2="134" y2="30" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="58" y1="8" x2="58" y2="52" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="82" y1="8" x2="82" y2="52" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      {closed && (
        <line x1="50" y1="52" x2="90" y2="8" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      )}
    </svg>
  );
}

function Coil() {
  return (
    <svg viewBox="0 0 140 60" className="h-[62px] w-[150px]" role="img" aria-label="ladder coil symbol">
      <line x1="6" y1="30" x2="50" y2="30" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M50 8 Q36 30 50 52" fill="none" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M90 8 Q104 30 90 52" fill="none" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="90" y1="30" x2="134" y2="30" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/* بوابة OR / NOR: شكل منحني، والفقاعة على الخرج هي اللي بتخليها NOR. */
function OrGate({ x, y, w, h, bubble }: { x: number; y: number; w: number; h: number; bubble?: boolean }) {
  const d = `M${x} ${y} Q${x + w * 0.58} ${y} ${x + w} ${y + h / 2} Q${x + w * 0.58} ${y + h} ${x} ${y + h} Q${x + w * 0.26} ${y + h / 2} ${x} ${y} Z`;
  return (
    <>
      <path d={d} fill="none" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
      {bubble && <circle cx={x + w + 5} cy={y + h / 2} r="4.5" fill="none" stroke={STROKE} strokeWidth="2" />}
    </>
  );
}

function AndGate({ x, y, w, h, bubble }: { x: number; y: number; w: number; h: number; bubble?: boolean }) {
  const r = h / 2;
  const d = `M${x} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x} Z`;
  return (
    <>
      <path d={d} fill="none" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
      {bubble && <circle cx={x + w + 5} cy={y + h / 2} r="4.5" fill="none" stroke={STROKE} strokeWidth="2" />}
    </>
  );
}

function NotGate({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <>
      <path d={`M${x} ${y} L${x} ${y + h} L${x + w} ${y + h / 2} Z`} fill="none" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
      <circle cx={x + w + 5} cy={y + h / 2} r="4.5" fill="none" stroke={STROKE} strokeWidth="2" />
    </>
  );
}

/* نفس الدايرة اللي في الفورم: A مع B·C على NOR فوق، و A مع B̄ على NAND تحت،
   والاتنين داخل NOR أخير بيطلع Q. */
function LogicCircuit() {
  return (
    <svg viewBox="0 0 390 215" className="h-auto w-full max-w-[390px]" role="img" aria-label="logic circuit A B C to Q">
      {/* المداخل */}
      <text x="4" y="30" fontSize="13" fill={STROKE} fontFamily="ui-monospace, monospace">A</text>
      <text x="4" y="85" fontSize="13" fill={STROKE} fontFamily="ui-monospace, monospace">B</text>
      <text x="4" y="110" fontSize="13" fill={STROKE} fontFamily="ui-monospace, monospace">C</text>

      {/* A: للبوابة العلوية وللـ NAND تحت */}
      <line x1="22" y1="25" x2="205" y2="25" stroke={STROKE} strokeWidth="1.8" />
      <line x1="45" y1="25" x2="45" y2="190" stroke={STROKE} strokeWidth="1.8" />
      <circle cx="45" cy="25" r="2.6" fill={STROKE} />
      <line x1="45" y1="190" x2="212" y2="190" stroke={STROKE} strokeWidth="1.8" />

      {/* B: لبوابة AND وللـ NOT (وبيتخطى خط C بقوس صغير) */}
      <line x1="22" y1="80" x2="150" y2="80" stroke={STROKE} strokeWidth="1.8" />
      <circle cx="95" cy="80" r="2.6" fill={STROKE} />
      <line x1="95" y1="80" x2="95" y2="97" stroke={STROKE} strokeWidth="1.8" />
      <path d="M95 97 A7 7 0 0 1 95 111" fill="none" stroke={STROKE} strokeWidth="1.8" />
      <line x1="95" y1="111" x2="95" y2="165" stroke={STROKE} strokeWidth="1.8" />
      <line x1="95" y1="165" x2="150" y2="165" stroke={STROKE} strokeWidth="1.8" />

      {/* C: لبوابة AND */}
      <line x1="22" y1="105" x2="150" y2="105" stroke={STROKE} strokeWidth="1.8" />

      {/* B·C */}
      <AndGate x={150} y={62} w={50} h={50} />
      <line x1="200" y1="87" x2="212" y2="87" stroke={STROKE} strokeWidth="1.8" />
      <line x1="212" y1="87" x2="212" y2="48" stroke={STROKE} strokeWidth="1.8" />
      <line x1="212" y1="48" x2="205" y2="48" stroke={STROKE} strokeWidth="1.8" />

      {/* (A + BC)̄ */}
      <OrGate x={205} y={8} w={58} h={62} bubble />
      <line x1="268" y1="39" x2="278" y2="39" stroke={STROKE} strokeWidth="1.8" />
      <line x1="278" y1="39" x2="278" y2="78" stroke={STROKE} strokeWidth="1.8" />
      <line x1="278" y1="78" x2="290" y2="78" stroke={STROKE} strokeWidth="1.8" />

      {/* B̄ */}
      <NotGate x={150} y={148} w={34} h={34} />
      <line x1="189" y1="165" x2="215" y2="165" stroke={STROKE} strokeWidth="1.8" />

      {/* (A · B̄)̄ */}
      <AndGate x={215} y={140} w={57} h={65} bubble />
      <line x1="277" y1="172" x2="285" y2="172" stroke={STROKE} strokeWidth="1.8" />
      <line x1="285" y1="172" x2="285" y2="120" stroke={STROKE} strokeWidth="1.8" />
      <line x1="285" y1="120" x2="290" y2="120" stroke={STROKE} strokeWidth="1.8" />

      {/* NOR النهائي */}
      <OrGate x={290} y={62} w={58} h={76} bubble />
      <line x1="353" y1="100" x2="372" y2="100" stroke={STROKE} strokeWidth="1.8" />
      <text x="374" y="105" fontSize="13" fill={STROKE} fontFamily="ui-monospace, monospace">Q</text>
    </svg>
  );
}

/* الشريطين والرنك: الطاقة من الشمال (L1) لليمين (N). */
function LadderFlow() {
  return (
    <svg viewBox="0 0 300 120" className="h-auto w-full max-w-[300px]" role="img" aria-label="ladder rails and power flow">
      <line x1="26" y1="8" x2="26" y2="112" stroke={STROKE} strokeWidth="2.4" />
      <line x1="274" y1="8" x2="274" y2="112" stroke={STROKE} strokeWidth="2.4" />
      <text x="18" y="6" fontSize="10" fill={STROKE} fontFamily="ui-monospace, monospace">L1</text>
      <text x="266" y="6" fontSize="10" fill={STROKE} fontFamily="ui-monospace, monospace">N</text>
      <line x1="26" y1="60" x2="274" y2="60" stroke={STROKE} strokeWidth="1.8" />
      <line x1="70" y1="46" x2="70" y2="74" stroke={STROKE} strokeWidth="1.8" />
      <line x1="84" y1="46" x2="84" y2="74" stroke={STROKE} strokeWidth="1.8" />
      <path d="M200 46 Q188 60 200 74" fill="none" stroke={STROKE} strokeWidth="1.8" />
      <path d="M224 46 Q236 60 224 74" fill="none" stroke={STROKE} strokeWidth="1.8" />
      <path d="M110 60 L180 60" stroke="var(--brand)" strokeWidth="2.4" strokeDasharray="7 5" />
      <path d="M180 60 l-8 -5 l0 10 z" fill="var(--brand)" />
    </svg>
  );
}

/* دورة المسح: قراءة المداخل ← تنفيذ البرنامج ← تحديث المخارج. */
function ScanCycle() {
  const box = (x: number, label: string) => (
    <g key={x}>
      <rect x={x} y="30" width="86" height="42" rx="8" fill="none" stroke={STROKE} strokeWidth="1.6" />
      <text x={x + 43} y="55" fontSize="9.5" fill={STROKE} textAnchor="middle" fontFamily="ui-monospace, monospace">
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 320 120" className="h-auto w-full max-w-[320px]" role="img" aria-label="PLC scan cycle">
      {box(6, 'Read inputs')}
      {box(112, 'Execute')}
      {box(218, 'Update out')}
      <path d="M92 51 L112 51" stroke={STROKE} strokeWidth="1.6" />
      <path d="M112 51 l-7 -4 l0 8 z" fill={STROKE} />
      <path d="M198 51 L218 51" stroke={STROKE} strokeWidth="1.6" />
      <path d="M218 51 l-7 -4 l0 8 z" fill={STROKE} />
      <path d="M261 72 L261 96 L49 96 L49 72" fill="none" stroke="var(--brand)" strokeWidth="1.6" strokeDasharray="6 4" />
      <path d="M49 72 l-4 7 l8 0 z" fill="var(--brand)" />
    </svg>
  );
}

export function QuizVisualFigure({ kind }: { kind: QuizVisual }) {
  return (
    <div
      dir="ltr"
      className="mt-2 flex justify-center rounded-xl border border-hair bg-canvas px-2 py-3"
    >
      {kind === 'no-contact' && <NoContact />}
      {kind === 'nc-contact' && <NoContact closed />}
      {kind === 'coil' && <Coil />}
      {kind === 'logic-circuit' && <LogicCircuit />}
      {kind === 'ladder-flow' && <LadderFlow />}
      {kind === 'scan-cycle' && <ScanCycle />}
    </div>
  );
}
