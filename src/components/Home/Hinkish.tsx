import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

/* ── حنكش: شخصية التطبيق ────────────────────────────────────────────────
   مش ستيكر بيرقص في مكانه. بيطلع من تحت الشاشة أو من فوقها، يمشي على
   الشريط اللي فوق الشريط السفلي، يقف، يبص، يقول جملة، يعمل حركة، ويمشي.
   بعد شوية يرجع من ناحية تانية.

   قواعد مش قابلة للتفاوض:
   - بيمشي في الشريط بتاعه بس، ومش بيغطي أي زرار (pointer-events: none).
   - بيسكت خالص على صفحة التايمر، ووقت أي عارض PDF أو فورم مفتوح.
   - الحركة كلها transform/opacity عشان تفضل برة الـmain thread.
   - على موبايل ضعيف: وضع واحد ثابت ونص، من غير مشي ولا تبديل صور.
   - الصور بتتحمّل بعد أول رسم، ومفيش حاجة على المسار الحرج. */

type Pose = 'idle' | 'walk1' | 'walk2' | 'walk3' | 'run' | 'peek' | 'wave' | 'point' | 'shrug' | 'celebrate' | 'sleep';

const SRC: Record<Pose, string> = {
  idle: '/hinkish/01_idle.webp',
  walk1: '/hinkish/02_walk_1.webp',
  walk2: '/hinkish/02_walk_2.webp',
  walk3: '/hinkish/02_walk_3.webp',
  run: '/hinkish/03_run.webp',
  peek: '/hinkish/04_peek.webp',
  wave: '/hinkish/05_wave.webp',
  point: '/hinkish/06_point.webp',
  shrug: '/hinkish/07_shrug.webp',
  celebrate: '/hinkish/08_celebrate.webp',
  sleep: '/hinkish/09_sleep.webp',
};

const LINES = [
  'حد عاوزني؟ أنا موجود هنا',
  'الماتريال محتاجة منك نص ساعة تركيز',
  'ذاكر شوية وبعدين ارتاح، مش العكس',
  'فيه امتحانات قربت… أنا بس بقول',
  'التايمر موجود فوق، استخدمه',
  'لو تعبت، اقفل كل حاجة ونام بدري',
  'حمّلت الماتريال على جهازك؟ بتفتح من غير نت',
  'أنا مش بزعجك، أنا بس بمر',
  'مذاكرة ٢٥ دقيقة وراحة ٥، مش كلامي ده',
  'الشيتات اللي في الفولدر مش هتحل نفسها',
  'خد نفس… وابدأ من أول صفحة',
  'أنا هنا لو احتجت حاجة، ومش هقعد كتير',
];

const STORAGE_KEY = 'dtu-hinkish-off';

/** جهاز ضعيف؟ ذاكرة أقل من ٤ جيجا أو معالج أقل من ٤ أنوية. */
function lowPower(): boolean {
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency || 4;
  return (typeof mem === 'number' && mem > 0 && mem <= 2) || cores <= 3;
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** فيه حاجة مهمة على الشاشة؟ العارض، أو ديالوج، أو فورم شغال. */
function busy(): boolean {
  if (document.querySelector('[data-material-viewer]')) return true;
  if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return true;
  const el = document.activeElement;
  if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return true;
  if (el && (el as HTMLElement).isContentEditable) return true;
  return false;
}

export function Hinkish() {
  const [mounted, setMounted] = useState(false);
  const [pose, setPose] = useState<Pose>('idle');
  const [line, setLine] = useState<string | null>(null);
  const [edge, setEdge] = useState<'bottom' | 'top'>('bottom');
  /* الشريط دايمًا فوق الشريط السفلي. مفيش نسخة من فوق: فوق بيغطي الكروت. */
  const [dir, setDir] = useState<1 | -1>(1);
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<{ kind: 'enter' | 'exit'; from: number; to: number; ms: number } | null>(null);
  const [bubbleSide, setBubbleSide] = useState<'left' | 'right'>('right');
  const timers = useRef<number[]>([]);
  const frameTimer = useRef<number | null>(null);
  const lastLine = useRef(-1);
  const stopped = useRef(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLImageElement>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  const clearAll = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    if (frameTimer.current !== null) {
      window.clearInterval(frameTimer.current);
      frameTimer.current = null;
    }
  }, []);

  const pickLine = useCallback(() => {
    let index = Math.floor(Math.random() * LINES.length);
    if (index === lastLine.current) index = (index + 1) % LINES.length;
    lastLine.current = index;
    return LINES[index];
  }, []);

  /* ظهور كامل: يدخل، يمشي لحد نص الشريط، يقف، يقول جملة، يعمل حركة،
     وبعدها يكمل ويطلع برة الشاشة. */
  const appearance = useCallback(() => {
    if (stopped.current || busy() || document.hidden) {
      later(appearance, 20_000);
      return;
    }
    const rightToLeft = Math.random() < 0.5;
    /* بيقف في النص، والبابل بيقف في الناحية التانية عشان ما يغطيش عليه.
       الأرقام بالبكسل من عرض الشريط نفسه، مش نسب من الصورة. */
    const strip = stripRef.current;
    const w = strip ? strip.clientWidth : window.innerWidth;
    const spriteW = spriteRef.current?.offsetWidth || 86;
    const stopX = rightToLeft
      ? Math.round(w * 0.5 + Math.random() * w * 0.12)
      : Math.round(w * 0.16 + Math.random() * w * 0.14);
    setBubbleSide(rightToLeft ? 'left' : 'right');
    setEdge('bottom');
    setDir(rightToLeft ? -1 : 1);
    setPhase({ kind: 'enter', from: rightToLeft ? w + 20 : -spriteW - 20, to: stopX, ms: 2400 });
    setVisible(true);
    setPose('walk1');

    let frame = 1;
    frameTimer.current = window.setInterval(() => {
      frame = frame === 1 ? 2 : frame === 2 ? 3 : 1;
      setPose(frame === 1 ? 'walk1' : frame === 2 ? 'walk2' : 'walk3');
    }, 170);

    later(() => {
      if (frameTimer.current !== null) {
        window.clearInterval(frameTimer.current);
        frameTimer.current = null;
      }
      setPose('idle');
      setLine(pickLine());
      later(() => {
        setPose(Math.random() < 0.5 ? 'wave' : Math.random() < 0.5 ? 'point' : 'shrug');
        later(() => {
          setLine(null);
          setPose('celebrate');
          later(() => {
            setPose('walk1');
            setPhase({ kind: 'exit', from: stopX, to: rightToLeft ? -spriteW - 20 : w + 20, ms: 1500 });
            later(() => {
              setVisible(false);
              later(appearance, 26_000 + Math.random() * 30_000);
            }, 1500);
          }, 1200);
        }, 3600);
      }, 700);
    }, 2400);
  }, [later, pickLine]);

  /* على جهاز ضعيف: وضع واحد ثابت ونص، من غير أي حركة */
  const staticAppearance = useCallback(() => {
    if (stopped.current || busy() || document.hidden) {
      later(staticAppearance, 30_000);
      return;
    }
    setEdge('bottom');
    setDir(1);
    setPose('idle');
    setVisible(true);
    setLine(pickLine());
    later(() => {
      setLine(null);
      setVisible(false);
      later(staticAppearance, 60_000);
    }, 7000);
  }, [later, pickLine]);

  useEffect(() => {
    if (reducedMotion()) return;
    try {
      if (localStorage.getItem(STORAGE_KEY) === '1') return;
    } catch {
      /* مش قادرين نقرا التخزين: بنكمل */
    }

    let cancelled = false;
    const weak = lowPower();

    /* بعد أول رسم وبعد ما الصفحة تهدى، نجيب الصور بهدوء */
    const start = () => {
      if (cancelled) return;
      const poses: Pose[] = weak ? ['idle'] : ['idle', 'walk1', 'walk2', 'walk3', 'wave', 'point', 'shrug', 'celebrate'];
      poses.forEach((p) => {
        const img = new Image();
        img.src = SRC[p];
      });
      setMounted(true);
      later(weak ? staticAppearance : appearance, 4500);
    };

    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void })
      .requestIdleCallback;
    if (idle) idle(start, { timeout: 4000 });
    else later(start, 2500);

    return () => {
      cancelled = true;
      clearAll();
    };
  }, [appearance, staticAppearance, later, clearAll]);

  const dismiss = useCallback(() => {
    stopped.current = true;
    clearAll();
    setVisible(false);
    setLine(null);
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* مش مشكلة */
    }
  }, [clearAll]);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 z-30 select-none ${
        edge === 'top' ? 'top-16' : 'bottom-[calc(3.75rem+env(safe-area-inset-bottom))] md:bottom-4'
      }`}
    >
      <div ref={stripRef} className="relative mx-auto h-[92px] w-full max-w-3xl overflow-hidden">
        {/* النص في الشريط نفسه مش مع الشخصية: عشان ما يطلعش برة الشاشة
            لما حنكش يبقى واقف على الطرف. */}
        {visible && line && (
          <div
            dir="rtl"
            className={`pointer-events-auto absolute bottom-1 z-10 max-w-[140px] rounded-xl border border-hair bg-card px-2 py-1.5 text-center text-[11px] font-semibold leading-snug text-ink shadow-sm ${
              bubbleSide === 'right' ? 'right-2 rounded-bl-sm' : 'left-2 rounded-br-sm'
            }`}
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label="إخفاء حنكش"
              className="absolute -top-2 -left-2 grid h-5 w-5 place-items-center rounded-full border border-hair bg-card text-muted-ink"
            >
              <X className="h-3 w-3" />
            </button>
            {line}
          </div>
        )}
        {visible && (
          <div
            key={phase ? phase.kind : 'idle'}
            dir="ltr"
            className={`absolute inset-y-0 left-0 w-full ${phase ? 'hinkish-walk' : ''}`}
            style={
              phase
                ? ({
                    animationDuration: `${phase.ms}ms`,
                    ['--hk-from' as string]: `${phase.from}px`,
                    ['--hk-to' as string]: `${phase.to}px`,
                  } as React.CSSProperties)
                : ({ transform: 'translate3d(18px, 0, 0)' } as React.CSSProperties)
            }
          >
            <img
              ref={spriteRef}
              src={SRC[pose]}
              alt=""
              width={96}
              height={104}
              decoding="async"
              loading="lazy"
              className="block h-[86px] w-auto"
              style={{ transform: dir === 1 ? 'scaleX(1)' : 'scaleX(-1)' }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
