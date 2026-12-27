import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/* ── حنكش: شخصية التطبيق ────────────────────────────────────────────────
   بيمشي حر في الصفحة كلها: فوق الكروت، يقف على كارت، يعدّي الصفحة،
   يطلع من حرف الشاشة، ويرجع من ناحية تانية. الكلام بيطلع منه هو: البابل
   متثبت على دماغه وبيتحرك معاه، والنص بيتكتب حرف حرف كأنه بيتكلم.

   قواعد ثابتة:
   - الشخصية والبابل كله pointer-events: none، فأي لمسة بتعدي للكارت
     اللي هو واقف عليه. الاستثناء الوحيد زرار «قول رأيك» وعلامة الإخفاء.
   - مفيش أي تأثير على الـlayout: كله fixed + transform، مفيش reflow.
   - بيسكت خالص على التايمر، ووقت أي عارض PDF، وأي فورم مفتوح، وأي ديالوج.
   - reduced motion: ما بيظهرش أصلاً. موبايل ضعيف: وضع واحد ثابت ونص.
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

/* الجملة اللي بيعرض فيها الفيدباك، ومعاها زرار حقيقي. */
const FEEDBACK_LINES = [
  'قولي إيه اللي ناقص، بجد بسمع',
  'حاجة مضايقاك في المنصة؟ اكتبها',
  'رأيك بيظبط اللي بعده، قوله',
];

/* السحب: بيتشال، بيتلخبط، وبيقع على رجله. */
const PICKUP_LINES = [
  'انزلني! أنا مش لعبة',
  'إيدك… إيدك، أنا بتحرك لوحدي',
  'يا ساتر، أنا باطير',
  'لأ لأ، أنا لسه مش جاهز للسفر',
];
const DRAG_LINES = [
  'بطّأ شوية، أنا بتلخبط',
  'خدني فين؟ ده مش مكاني',
  'أنا مش فأر تجارب يا عم',
  'أنا مش شايف حاجة من هنا',
];
const DROP_LINES = [
  'أه… نزلت على رجلي، الحمد لله',
  'كده أحسن، شكراً',
  'لسه مش متأكد إني مبسوط، بس ماشي',
  'أنا هكمل مشي كأن حاجة ما حصلتش',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const STORAGE_KEY = 'dtu-hinkish-off';
const SPRITE_H = 96;
/* خطوة واحدة = ٣٠ بكسل تقريبًا. سرعة إطار المشي بتتحسب من السرعة الحقيقية
   عشان رجله ما تتزحلقش على الأرض. */
const STEP_PX = 30;
const PACE = 150;      /* بكسل/ثانية في المشي العادي */
const PACE_IN = 210;   /* وهو داخل من حد الشاشة */
const PACE_OUT = 190;  /* وهو خارج */
const HEADER_H = 68;
const NAV_H = 64;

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

type Pos = { x: number; y: number };

export function Hinkish() {
  const [mounted, setMounted] = useState(false);
  const [pose, setPose] = useState<Pose>('idle');
  const [pos, setPos] = useState<Pos>({ x: 16, y: 0 });
  const [moveMs, setMoveMs] = useState(0);
  /* 1 = زي ما اتّرسمت (وشها شمال)، -1 = معكوسة (وشها يمين) */
  const [facing, setFacing] = useState<1 | -1>(1);
  const facingRef = useRef<1 | -1>(1);
  const [visible, setVisible] = useState(false);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [tailDown, setTailDown] = useState(true);
  const [offerFeedback, setOfferFeedback] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [bubbleShift, setBubbleShift] = useState(0);
  const [tilt, setTilt] = useState(0);

  const timers = useRef<number[]>([]);
  const frameTimer = useRef<number | null>(null);
  const typeTimer = useRef<number | null>(null);
  const lastLine = useRef(-1);
  const stopped = useRef(false);
  const spriteRef = useRef<HTMLImageElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ dx: number; dy: number; ox: number; oy: number; moved: boolean; said: boolean; lastX: number; lastT: number } | null>(null);
  const swing = useRef({ angle: 0, target: 0, raf: 0, lastPaint: 0 });
  const size = useRef({ w: 68, h: SPRITE_H });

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
    if (typeTimer.current !== null) {
      window.clearInterval(typeTimer.current);
      typeTimer.current = null;
    }
  }, []);

  const pickLine = useCallback(() => {
    let index = Math.floor(Math.random() * LINES.length);
    if (index === lastLine.current) index = (index + 1) % LINES.length;
    lastLine.current = index;
    return LINES[index];
  }, []);

  /* مكان آمن: كله جوّه الشاشة، وفوق الشريط السفلي. */
  const clampPos = useCallback((p: Pos): Pos => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = size.current.w;
    const h = size.current.h;
    return {
      x: Math.min(Math.max(6, p.x), Math.max(6, vw - w - 6)),
      y: Math.min(Math.max(HEADER_H, p.y), Math.max(HEADER_H, vh - NAV_H - h - 8)),
    };
  }, []);

  /* نقطة قريبة: مسافة محدودة، عشان الشاشة العريضة ما تبقاش مشوار واحد طويل. */
  const spotNear = useCallback((): Pos => {
    const from = posRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = size.current.w;
    const h = size.current.h;
    const legMax = Math.round(Math.min(560, Math.max(220, vw * 0.3)));
    const minX = 8;
    const maxX = Math.max(minX, vw - w - 8);
    const minY = HEADER_H + 6;
    const maxY = Math.max(minY, vh - NAV_H - h - 10);
    for (let i = 0; i < 8; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = legMax * (0.45 + Math.random() * 0.55);
      const x = from.x + Math.cos(angle) * dist;
      const y = from.y + Math.sin(angle) * dist * 0.7;
      if (x >= minX && x <= maxX && y >= minY && y <= maxY) return { x, y };
    }
    return { x: minX + Math.random() * (maxX - minX), y: minY + Math.random() * (maxY - minY) };
  }, []);

  /* حد الشاشة اللي بيطلع أو يدخل منه. */
  const edgePoint = useCallback((side: 'bottom' | 'top' | 'left' | 'right'): Pos => {
    const w = size.current.w;
    const h = size.current.h;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (side === 'bottom') return { x: 16 + Math.random() * Math.max(8, vw - w - 32), y: vh + 8 };
    if (side === 'top') return { x: 16 + Math.random() * Math.max(8, vw - w - 32), y: -h - 8 };
    if (side === 'left') return { x: -w - 8, y: HEADER_H + Math.random() * Math.max(8, vh - HEADER_H - NAV_H - h) };
    return { x: vw + 8, y: HEADER_H + Math.random() * Math.max(8, vh - HEADER_H - NAV_H - h) };
  }, []);

  const walkFrames = useCallback((speed: number) => {
    if (frameTimer.current !== null) window.clearInterval(frameTimer.current);
    let frame = 1;
    setPose('walk1');
    const interval = Math.max(80, Math.min(280, Math.round((STEP_PX / speed) * 1000)));
    frameTimer.current = window.setInterval(() => {
      frame = frame === 1 ? 2 : frame === 2 ? 3 : 1;
      setPose(frame === 1 ? 'walk1' : frame === 2 ? 'walk2' : 'walk3');
    }, interval);
  }, []);

  const stopFrames = useCallback(() => {
    if (frameTimer.current !== null) {
      window.clearInterval(frameTimer.current);
      frameTimer.current = null;
    }
  }, []);

  const posRef = useRef<Pos>({ x: 16, y: 0 });

  /* مشي لمسافة حقيقية: السرعة ثابتة تقريبًا، فالخطوة القصيرة بتاخد وقت أقل. */
  const walkTo = useCallback(
    (target: Pos, then: () => void, speed = PACE) => {
      const dx = target.x - posRef.current.x;
      const dy = target.y - posRef.current.y;
      const dist = Math.hypot(dx, dy);
      const ms = Math.max(420, Math.round((dist / speed) * 1000));
      /* الرسمة وشها ناحية شمال الشاشة، فلو بيمشي يمين بنعكسها.
         لو الاتجاه اتغيّر، بنلفّه الأول (١٢٠ مللي) وبعدين نبدأ المشي،
         عشان ما يمشيش بالعكس وهو بيتلف. */
      const nextFacing: 1 | -1 = dx > 0 ? -1 : 1;
      const turning = Math.abs(dx) > 6 && nextFacing !== facingRef.current;
      if (Math.abs(dx) > 6) {
        facingRef.current = nextFacing;
        setFacing(nextFacing);
      }
      const begin = () => {
        setMoveMs(ms);
        setPos(target);
        posRef.current = target;
        walkFrames(speed);
        later(() => {
          stopFrames();
          then();
        }, ms);
      };
      /* ١٦٠ مللي = مدة اللف ١٢٠ + هامش، فأول خطوة بتبدأ وهو واقف ومتلفّت */
      if (turning) later(begin, 160);
      else begin();
    },
    [later, stopFrames, walkFrames],
  );

  /* الكتابة حرف حرف. */
  const say = useCallback(
    (line: string, then: () => void, feedback = false) => {
      setText('');
      setTyping(true);
      setOfferFeedback(feedback);
      let i = 0;
      if (typeTimer.current !== null) window.clearInterval(typeTimer.current);
      typeTimer.current = window.setInterval(() => {
        i += 1;
        setText(line.slice(0, i));
        if (i >= line.length) {
          if (typeTimer.current !== null) window.clearInterval(typeTimer.current);
          typeTimer.current = null;
          setTyping(false);
          const hold = feedback ? 7000 : 2600 + Math.min(1800, line.length * 40);
          later(() => {
            setOfferFeedback(false);
            setText('');
            then();
          }, hold);
        }
      }, 45);
    },
    [later],
  );

  /* ظهور كامل: يدخل من حد، يمشي لنقطة، يقول، يمشي لنقطة تانية، ويطلع. */
  const appearance = useCallback(() => {
    if (stopped.current || busy() || document.hidden) {
      later(appearance, 15_000);
      return;
    }
    const sides: Array<'bottom' | 'top' | 'left' | 'right'> = ['bottom', 'bottom', 'left', 'right', 'top'];
    const entry = sides[Math.floor(Math.random() * sides.length)];
    const exit = sides[Math.floor(Math.random() * sides.length)];

    const start = edgePoint(entry);
    posRef.current = start;
    setVisible(false);
    setPos(start);
    setMoveMs(0);
    setText('');
    setOfferFeedback(false);
    setPose('walk1');

    const vw = window.innerWidth;
    const baseLegs = vw >= 1200 ? 3 : vw >= 700 ? 3 : 2;
    const legs = baseLegs + (Math.random() < 0.35 ? 1 : 0);

    const leave = () => {
      setPose('walk1');
      walkTo(edgePoint(exit), () => {
        setVisible(false);
        setText('');
        later(appearance, 22_000 + Math.random() * 30_000);
      }, PACE_OUT);
    };

    const talkAt = (index: number) => {
      if (index >= legs) {
        leave();
        return;
      }
      const feedback = Math.random() < 0.3;
      const line = feedback
        ? FEEDBACK_LINES[Math.floor(Math.random() * FEEDBACK_LINES.length)]
        : pickLine();
      setPose(Math.random() < 0.5 ? 'idle' : Math.random() < 0.5 ? 'wave' : 'point');
      setTailDown(posRef.current.y > 140);
      say(line, () => {
        setPose(Math.random() < 0.5 ? 'celebrate' : 'shrug');
        later(() => {
          walkTo(spotNear(), () => talkAt(index + 1));
        }, 700);
      }, feedback);
    };

    /* الدخول: من برة الشاشة لأول نقطة. */
    const first = spotNear();
    const dx = first.x - start.x;
    const dy = first.y - start.y;
    const ms = Math.max(500, Math.round((Math.hypot(dx, dy) / PACE_IN) * 1000));
    const nextFacing: 1 | -1 = dx > 0 ? -1 : 1;
    const turning = Math.abs(dx) > 6 && nextFacing !== facingRef.current;
    if (Math.abs(dx) > 6) {
      facingRef.current = nextFacing;
      setFacing(nextFacing);
    }
    later(() => {
      setVisible(true);
      setMoveMs(ms);
      setPos(first);
      posRef.current = first;
      walkFrames(PACE_IN);
      later(() => {
        stopFrames();
        talkAt(0);
      }, ms);
    }, turning ? 200 : 60);
  }, [edgePoint, later, pickLine, say, spotNear, stopFrames, walkFrames, walkTo]);

  /* على جهاز ضعيف: وضع واحد ثابت ونص، من غير أي حركة */
  const staticAppearance = useCallback(() => {
    if (stopped.current || busy() || document.hidden) {
      later(staticAppearance, 30_000);
      return;
    }
    const vh = window.innerHeight;
    setPose('idle');
    setPos({ x: 16, y: vh - NAV_H - size.current.h - 14 });
    posRef.current = { x: 16, y: vh - NAV_H - size.current.h - 14 };
    setMoveMs(0);
    setVisible(true);
    setTailDown(true);
    setText(pickLine());
    setOfferFeedback(false);
    later(() => {
      setText('');
      setVisible(false);
      later(staticAppearance, 70_000);
    }, 8000);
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

    const start = () => {
      if (cancelled) return;
      if (spriteRef.current) {
        size.current = { w: spriteRef.current.offsetWidth || 68, h: spriteRef.current.offsetHeight || SPRITE_H };
      }
      const poses: Pose[] = weak ? ['idle'] : ['idle', 'walk1', 'walk2', 'walk3', 'wave', 'point', 'shrug', 'celebrate'];
      poses.forEach((p) => {
        const img = new Image();
        img.src = SRC[p];
      });
      setMounted(true);
      later(weak ? staticAppearance : appearance, 3500);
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
    setText('');
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* مش مشكلة */
    }
  }, [clearAll]);

  const openFeedback = useCallback(() => {
    window.dispatchEvent(new CustomEvent('dtu-feedback'));
  }, []);

  /* البابل ما يطلعش برة الشاشة لما حنكش يبقى على الطرف: بنزحزحه لجوّه
     والذيل بيفضل شاور على دماغه. */
  useLayoutEffect(() => {
    const el = bubbleRef.current;
    if (!el) return;
    const bw = el.offsetWidth;
    const center = pos.x + size.current.w / 2;
    const want = Math.min(Math.max(8, center - bw / 2), Math.max(8, window.innerWidth - bw - 8));
    setBubbleShift(want - (center - bw / 2));
  }, [text, pos.x, tailDown, visible]);

  /* وهو في الإيد: بيتعلّق من نقطة الإمساك، ويتمايل مع سرعة السحب،
     ويهدى لما السحب يقف. مفيش تبديل بوزات سريع زي الأول. */
  const swingLoop = useCallback(() => {
    const s = swing.current;
    if (s.raf) return;
    const tick = () => {
      const st = swing.current;
      st.angle += (st.target - st.angle) * 0.16;
      const settled = Math.abs(st.target - st.angle) < 0.25;
      if (settled && st.target === 0) {
        st.angle = 0;
        setTilt(0);
        st.raf = 0;
        return;
      }
      const now = performance.now();
      if (now - st.lastPaint > 28) {
        st.lastPaint = now;
        setTilt(st.angle);
      }
      st.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, []);

  const stopSwing = useCallback(() => {
    const s = swing.current;
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.angle = 0;
    s.target = 0;
    setTilt(0);
  }, []);

  /* ── السحب ───────────────────────────────────────────────────────────
     المساحة اللي بتتشال هي الشخصية بس. touch-action: none بتمنع إن
     السحب يتحوّل لسكرول، والـpointer capture بتمنع إن اللمسة توصل للكارت. */
  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLImageElement>) => {
      if (stopped.current) return;
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* مش مشكلة */
      }
      clearAll();
      stopFrames();
      const here = posRef.current;
      dragRef.current = {
        dx: e.clientX - here.x,
        dy: e.clientY - here.y,
        ox: here.x,
        oy: here.y,
        moved: false,
        said: false,
        lastX: e.clientX - here.x,
        lastT: performance.now(),
      };
      setMoveMs(0);
      setDragging(true);
      setOfferFeedback(false);
      setText('');
      /* بيتعلّق: إيديه فوق ودماغه مرفوعة، مش بوزة بتتبدل كل ربع ثانية */
      setPose('celebrate');
      swing.current.angle = 0;
      swing.current.target = 0;
      swingLoop();
      say(pick(PICKUP_LINES), () => {}, false);
    },
    [clearAll, say, stopFrames, swingLoop],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLImageElement>) => {
      const d = dragRef.current;
      if (!d) return;
      e.preventDefault();
      const next = { x: e.clientX - d.dx, y: e.clientY - d.dy };
      posRef.current = next;
      setPos(next);
      setTailDown(next.y > 150);
      /* التمايل بيتبع سرعة الإيد: لليمين بيتعلق شماله، ولما تقف بيرجع لوسطه */
      const now = performance.now();
      const dt = Math.max(16, now - d.lastT);
      const vx = ((next.x - d.lastX) / dt) * 1000;
      d.lastX = next.x;
      d.lastT = now;
      swing.current.target = Math.max(-26, Math.min(26, -vx * 0.045));
      swingLoop();
      if (Math.abs(next.x - d.ox) > 4) {
        const f: 1 | -1 = next.x > d.ox ? -1 : 1;
        if (f !== facingRef.current) {
          facingRef.current = f;
          setFacing(f);
        }
      }
      if (!d.said && Math.hypot(next.x - d.ox, next.y - d.oy) > 55) {
        d.said = true;
        d.moved = true;
        say(pick(DRAG_LINES), () => {}, false);
      }
    },
    [say, swingLoop],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLImageElement>) => {
      const d = dragRef.current;
      dragRef.current = null;
      if (!d) return;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* مش مشكلة */
      }
      stopFrames();
      setDragging(false);
      swing.current.target = 0;
      const landed = clampPos(posRef.current);
      posRef.current = landed;
      setMoveMs(0);
      setPos(landed);
      setPose('celebrate');
      const vh = window.innerHeight;
      const line =
        landed.y < HEADER_H
          ? 'هنا فوق؟ أنا لسه صاحي، بس عالي أوي'
          : landed.y > vh - NAV_H - size.current.h - 40
            ? 'على الزراير؟ لأ شكراً، أنا أنزل تحت'
            : pick(DROP_LINES);
      say(line, () => {
        later(() => {
          setPose('idle');
          walkTo(spotNear(), () => {
            setPose('wave');
            say(pickLine(), () => later(appearance, 9000));
          });
        }, 500);
      }, false);
    },
    [appearance, clampPos, later, pickLine, say, spotNear, stopFrames, walkTo, swingLoop],
  );

  if (!mounted) return null;

  /* portal على body: عشان يطلع فوق الهيدر والشريط السفلي وقت السحب،
     ومن غير ما يدخل جوّه أي stacking context بتاع الصفحة. */
  return createPortal(
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 select-none overflow-hidden ${dragging ? 'z-[70]' : 'z-30'}`}
    >
      {/* الشخصية: مفيش أي حاجة هنا بتاخد لمسة، والبابل بيمشي معاها. */}
      <div
        className="absolute left-0 top-0"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          transition: moveMs ? `transform ${moveMs}ms linear` : 'none',
          opacity: visible ? 1 : 0,
          transitionProperty: moveMs ? 'transform, opacity' : 'opacity',
          transitionDuration: moveMs ? `${moveMs}ms, 240ms` : '240ms',
          transitionTimingFunction: 'linear, ease-out',
          willChange: 'transform',
        }}
      >
        <img
          ref={spriteRef}
          src={SRC[pose]}
          alt=""
          width={96}
          height={104}
          decoding="async"
          loading="lazy"
          draggable={false}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`block w-auto select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{
            height: SPRITE_H,
            pointerEvents: visible ? 'auto' : 'none',
            touchAction: 'none',
            /* الرسمة وشها شمال، فبنعكسها لما يمشي يمين. الانعكاس بيتحرك
               في ١٥٠ مللي عشان ما يعملش پوپ. */
            transform: `rotate(${tilt * facing}deg) scaleX(${facing})`,
            transition: dragging ? 'none' : 'transform 120ms ease-out',
            filter: dragging ? 'drop-shadow(0 6px 10px rgba(0,0,0,0.18))' : undefined,
            transformOrigin: dragging ? '50% 12%' : '50% 60%',
          }}
        />

        {visible && text && (
          <div
            ref={bubbleRef}
            dir="rtl"
            className={`absolute left-1/2 z-10 w-max max-w-[190px] rounded-xl border border-hair bg-card px-2.5 py-1.5 text-center text-[11.5px] font-semibold leading-snug text-ink shadow-sm ${
              tailDown ? 'bottom-full mb-2' : 'top-full mt-2'
            }`}
            style={{ transform: `translateX(calc(-50% + ${bubbleShift}px))` }}
          >
            {/* الذيل بيشاور على دماغه */}
            <span
              className={`absolute h-2 w-2 -translate-x-1/2 rotate-45 border-hair bg-card ${
                tailDown ? '-bottom-1 border-b border-r' : '-top-1 border-l border-t'
              }`}
              style={{ left: `calc(50% - ${bubbleShift}px)` }}
            />
            <span>{text}</span>
            {typing && <span className="ms-0.5 inline-block h-3 w-[2px] animate-pulse bg-ink align-middle" />}
            {offerFeedback && !typing && (
              <button
                type="button"
                onClick={openFeedback}
                className="pointer-events-auto mt-1.5 block w-full rounded-lg bg-brand px-2 py-1 text-[11px] font-bold text-white"
              >
                قول رأيك
              </button>
            )}
            <button
              type="button"
              onClick={dismiss}
              aria-label="إخفاء حنكش"
              className="pointer-events-auto absolute -left-2 -top-2 grid h-5 w-5 place-items-center rounded-full border border-hair bg-card text-muted-ink"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
