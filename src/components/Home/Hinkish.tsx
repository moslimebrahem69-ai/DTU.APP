import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HinkishLookLayer } from '../Common/HinkishLook';
import { useLook } from '../../lib/rewards';
import { X, Volume2, VolumeX } from 'lucide-react';
import {
  createRecognizer, speechRecognitionAvailable, speakableText,
  type Recognizer
} from '../../lib/voice';
import { hasLine, playLine, stopLine, type LineHandle } from '../../lib/hinkishVoice';
import { SALAH_LINE, markSalah, salahDue } from '../../lib/salah';
import { speakHankash, stopHankashSpeech } from '../../lib/hankashSpeak';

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

/* كل مستطيلات النص الظاهرة في الصفحة، من غير اللي جوه البابل نفسه.
   Range.getBoundingClientRect بيدي مكان النص الحقيقي — أدق من قياس العنصر
   اللي حواليه، ومابيتأثرش بالحشو ولا بالمساحات الفاضية. */
function textRectsUnder(rect: DOMRect, self?: Element | null): boolean {
  if (typeof document === 'undefined') return false;
  const root = document.querySelector('main') ?? document.body;
  if (!root) return false;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node: Node | null = walker.nextNode();
  let guard = 0;
  while (node && guard < 3000) {
    guard += 1;
    const raw = node.textContent;
    if (raw && raw.trim() && !(self && self.contains(node))) {
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (
        r.width > 1 && r.height > 1 &&
        r.right > rect.left + 2 && r.left < rect.right - 2 &&
        r.bottom > rect.top + 2 && r.top < rect.bottom - 2
      ) {
        return true;
      }
    }
    node = walker.nextNode();
  }
  return false;
}

/* نفس القياس، بس بيرجّع عدد سطور النص اللي المستطيل بيغطيها — عشان نختار
   أقل مكان مزاحمة بدل ما نقعد على سطر كامل. */
function textClashCount(rect: DOMRect): number {
  if (typeof document === 'undefined') return 0;
  const root = document.querySelector('main') ?? document.body;
  if (!root) return 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node: Node | null = walker.nextNode();
  let guard = 0;
  let count = 0;
  while (node && guard < 3000) {
    guard += 1;
    const raw = node.textContent;
    if (raw && raw.trim()) {
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width > 1 && r.height > 1 &&
          r.right > rect.left + 2 && r.left < rect.right - 2 &&
          r.bottom > rect.top + 2 && r.top < rect.bottom - 2) {
        count += 1;
      }
    }
    node = walker.nextNode();
  }
  return count;
}

type Angle = 'front' | 'q34' | 'side' | 'back';
type Special = 'wave' | 'point' | 'shrug' | 'celebrate' | 'sleep' | 'held' | 'peek';
type Pose =
  | `${Angle}_idle`
  | `${Angle}_walk1`
  | `${Angle}_walk2`
  | `${Angle}_walk3`
  | `${Angle}_walk4`
  | Special;

const ANGLES: Angle[] = ['front', 'q34', 'side', 'back'];
const SPECIALS: Special[] = ['wave', 'point', 'shrug', 'celebrate', 'sleep', 'held', 'peek'];

const SRC = {} as Record<Pose, string>;
ANGLES.forEach((a) => {
  SRC[`${a}_idle` as Pose] = `/hinkish/v2/${a}_idle.webp`;
  for (let i = 1; i <= 4; i += 1) SRC[`${a}_walk${i}` as Pose] = `/hinkish/v2/${a}_walk_${i}.webp`;
});
SPECIALS.forEach((sp) => {
  SRC[sp] = `/hinkish/v2/${sp}.webp`;
});

/* الزوايا على دايرة: 0 قدام، 45 تلات أرباع، 90 جانبي، 180 ضهر. */
const ANGLE_DEG: Record<Angle, number> = { front: 0, q34: 45, side: 90, back: 180 };
const DEG_ANGLE: Array<[number, Angle]> = [[0, 'front'], [45, 'q34'], [90, 'side'], [180, 'back']];
const TURN_MS = 105;

/* الزاوية من اتجاه المشي الحقيقي: الطول لقدام/ورا، العرض جانبي، والباقي تلات أرباع. */
function angleFor(dx: number, dy: number): Angle {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ay > ax * 1.5) return dy > 0 ? 'front' : 'back';
  if (ax > ay * 1.5) return 'side';
  return 'q34';
}

/* الجانبي والتلات أرباع مرسومين باصّين يمين، فبنعكسهم لما يمشي شمال.
   القدام والضهر متناظرين، ما بيتعكسوش. */
function mirrorFor(angle: Angle, dx: number): 1 | -1 {
  if (angle === 'front' || angle === 'back') return 1;
  return dx >= 0 ? 1 : -1;
}

/* تحميل على حسب الزاوية: مفيش 27 صورة على المسار الحرج. */
const loaded = new Set<string>();
const ready = new Set<string>();
function preloadPose(pose: Pose) {
  if (loaded.has(pose)) return;
  loaded.add(pose);
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    ready.add(pose);
  };
  img.src = SRC[pose];
}
function preloadAngle(angle: Angle) {
  preloadPose(`${angle}_idle` as Pose);
  for (let i = 1; i <= 4; i += 1) preloadPose(`${angle}_walk${i}` as Pose);
}
function preloadRest() {
  (Object.keys(SRC) as Pose[]).forEach(preloadPose);
}

const LINES = [
  'حد عاوزني؟ أنا موجود هنا',
  'الماتريال محتاجة منك نص ساعة تركيز',
  'ذاكر شوية وبعدين ارتاح، مش العكس',
  'فيه امتحانات قربت… أنا بس بقول',
  'التايمر موجود فوق، استخدمه',
  'لو تعبت، اقفل كل حاجة ونام بدري',
  'حمّلت الماتريال على جهازك؟ بتفتح من غير نت',
  'أنا مش بزعجك، أنا بس بمر',
  'مذاكرة 25 دقيقة وراحة 5، مش كلامي ده',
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
/* مدة الإخفاء بعد ما يدوس ✕: نص ساعة وبيرجع لوحده. */
export const HIDE_FOR_MS = 30 * 60 * 1000;
const SPRITE_H = 116;
const SPRITE_W = 93;
const MOBILE_W = 64;
const MOBILE_H = 80;
/* خطوة واحدة = 30 بكسل تقريبًا. سرعة إطار المشي بتتحسب من السرعة الحقيقية
   عشان رجله ما تتزحلقش على الأرض. */
const STEP_PX = 30;
const PACE = 150;      /* بكسل/ثانية في المشي العادي */
const PACE_IN = 210;   /* وهو داخل من حد الشاشة */
const PACE_OUT = 190;  /* وهو خارج */
const HEADER_H = 68;
const NAV_H = 64;

/** جهاز ضعيف؟ ذاكرة أقل من 4 جيجا أو معالج أقل من 4 أنوية. */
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
  /* مرآة لحالة الظهور، عشان التايمر يقراها من غير ما يتعمل من الأول كل شوية */
  const visibleRef = useRef(false);
  const look = useLook();
  const [pose, setPose] = useState<Pose>('front_idle');
  /* ما بنبدّلش الصورة قبل ما تكون جاهزة: مفيش إطار فاضي بين البوزات. */
  const poseSeq = useRef(0);
  const show = useCallback((next: Pose) => {
    const seq = poseSeq.current + 1;
    poseSeq.current = seq;
    if (ready.has(next)) {
      setPose(next);
      return;
    }
    preloadPose(next);
    const tick = () => {
      if (poseSeq.current !== seq) return;
      if (ready.has(next)) setPose(next);
      else window.setTimeout(tick, 50);
    };
    window.setTimeout(tick, 50);
  }, []);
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
  /* البابل بيتخفي لما يبقى فوقه كلام مكتوب: كارت شفاف فوق نص = النص بيتغطى،
     وده مش مقبول في أي مكان في الصفحة. بنقيس مكانه كل مرة يتغيّر ونقارنه
     بمستطيلات النص الحقيقية اللي تحته. */
  const [overText, setOverText] = useState(false);
  /* على الموبايل البابل كان مسموح له يقعد فوق كلام مكتوب (سطر «فاضل كام يوم»
     في الهيرو مثلاً). بنجرّب الأول نقلبه فوق راس حنكش، ولو برضه فوق كلام
     بيتخفي — النص اللي الطالب محتاجه أهم من الكلام. */
  const [flipAbove, setFlipAbove] = useState(false);
  const overKey = useRef('');
  const [tilt, setTilt] = useState(0);
  /* الصوت: 'off' ساكت، 'speaking' بيتكلم، 'listening' بيسمع، 'thinking' بيستنى الرد */
  const [voice, setVoice] = useState<'off' | 'speaking' | 'listening' | 'thinking'>('off');
  /* الصوت اختياري ومقفول افتراضيًا: التطبيق ما بيفاجئش حد بصوت وهو بيفتحه. */
  const [voiceOn, setVoiceOn] = useState(() => {
    try {
      /* الصوت شغال افتراضيًا: '0' بس هي اللي بتقفله من زرار السماعة. */
      return localStorage.getItem('dtu-hinkish-voice') !== '0';
    } catch {
      return false;
    }
  });
  const voiceOnRef = useRef(false);
  const voiceRef = useRef<'off' | 'speaking' | 'listening' | 'thinking'>('off');
  const speakRef = useRef<LineHandle | null>(null);
  const recRef = useRef<Recognizer | null>(null);

  const timers = useRef<number[]>([]);
  const frameTimer = useRef<number | null>(null);
  const typeTimer = useRef<number | null>(null);
  const lastLine = useRef(-1);
  const stopped = useRef(false);
  const spriteRef = useRef<HTMLImageElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  /* على الموبايل البابل بيتحط جنب حنكش مش فوقه: فوقه بيغطي كارت من شبكة
     الأدوات. على الشاشات الكبيرة بيفضل فوق دماغه زي ما هو. */
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 640);
  const dragRef = useRef<{ dx: number; dy: number; ox: number; oy: number; moved: boolean; said: boolean; saidDrag: boolean; lastX: number; lastT: number } | null>(null);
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
  /* مكان واقف مش فوق كلام مكتوب. بنقيس جسمه الحقيقي من الصورة نفسها
     (عرضها بيطلع من النسبة، مش ثابت) + المساحة اللي بابله بياخدها فوقه. */
  const isFreeSpot = useCallback((x: number, y: number): boolean => {
    const w = spriteRef.current?.offsetWidth || size.current.w;
    const h = spriteRef.current?.offsetHeight || size.current.h;
    return !textRectsUnder(new DOMRect(x - 12, y - 52, w + 24, h + 52));
  }, []);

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
    /* حنكش بيمشي في الهوامش مش فوق المحتوى: على الشاشات الواسعة بيفضل في
       الجناب بره عمود المحتوى (وعشان كده البابل بتاعه ما بيغطيش كروت)،
       وعلى الضيق بيفضل في الشريط اللي تحت آخر الكروت. */
    const COLUMN = 1120;
    const gutter = Math.max(0, Math.floor((vw - COLUMN) / 2));
    const wide = gutter >= 90 + w;
    const bands: Array<[number, number]> = wide
      ? [
          [minX, gutter - 8],
          [vw - gutter + 8, maxX],
        ].filter(([a, b]) => b > a) as Array<[number, number]>
      : [[minX, maxX]];
    const pickBand = (x: number) => bands.some(([a, b]) => x >= a && x <= b);
    const bottomBand = vh - NAV_H - h - 96;
    /* مش واقف على كلام: النقطة اللي جسمه هيغطي فيها نص بنرفضها ونجرب غيرها،
       فما ينتهيش بيه الأمر واقف فوق سطر أو عنوان. */
    const free = (x: number, y: number) => isFreeSpot(x, y);
    for (let i = 0; i < 24; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = legMax * (0.45 + Math.random() * 0.55);
      const x = from.x + Math.cos(angle) * dist;
      const y = from.y + Math.sin(angle) * dist * 0.7;
      const yOk = wide ? y >= minY && y <= maxY : y >= Math.max(minY, bottomBand - 40) && y <= maxY;
      if (x >= minX && x <= maxX && pickBand(x) && yOk && free(x, y)) return { x, y };
    }
    for (let i = 0; i < 10; i += 1) {
      const band = bands[Math.floor(Math.random() * bands.length)];
      const x = band[0] + Math.random() * (band[1] - band[0]);
      const y = wide ? minY + Math.random() * (maxY - minY) : Math.max(minY, bottomBand) + Math.random() * Math.max(0, maxY - Math.max(minY, bottomBand));
      if (free(x, y)) return { x, y };
    }
    const band = bands[Math.floor(Math.random() * bands.length)];
    return { x: band[0] + Math.random() * (band[1] - band[0]), y: wide ? minY : Math.max(minY, bottomBand) };
  }, [isFreeSpot]);

  /* قفل المكان: أي حركة بتحط حنكش في هامش الشاشة، مش فوق المحتوى.
     بيشتغل على كل المسارات (المشي، الظهور، السحب) عشان البابل ما يغطيش كروت. */
  useEffect(() => {
    const clamp = () => {
      const vw = window.innerWidth;
      const w = size.current.w || 80;
      const COLUMN = 1120;
      const gutter = Math.floor((vw - COLUMN) / 2);
      if (gutter < 90 + w) return;
      setPos((p) => {
        const leftBand = [8, gutter - 8];
        const rightBand = [vw - gutter + 8, vw - w - 8];
        const inLeft = p.x >= leftBand[0] && p.x <= leftBand[1];
        const inRight = p.x >= rightBand[0] && p.x <= rightBand[1];
        if (inLeft || inRight) return p;
        const mid = p.x + w / 2;
        const target = mid < vw / 2 ? leftBand[0] + Math.random() * (leftBand[1] - leftBand[0]) : rightBand[0] + Math.random() * (rightBand[1] - rightBand[0]);
        return { x: target, y: p.y };
      });
    };
    clamp();
    window.addEventListener('resize', clamp);
    return () => window.removeEventListener('resize', clamp);
  }, [pos.x, pos.y]);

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

  const walkFrames = useCallback((speed: number, angle: Angle) => {
    if (frameTimer.current !== null) window.clearInterval(frameTimer.current);
    let frame = 1;
    preloadAngle(angle);
    show(`${angle}_walk1` as Pose);
    const interval = Math.max(70, Math.min(260, Math.round((STEP_PX / speed) * 1000)));
    frameTimer.current = window.setInterval(() => {
      frame = frame === 4 ? 1 : frame + 1;
      show(`${angle}_walk${frame}` as Pose);
    }, interval);
  }, []);

  const stopFrames = useCallback(() => {
    if (frameTimer.current !== null) {
      window.clearInterval(frameTimer.current);
      frameTimer.current = null;
    }
  }, []);

  const posRef = useRef<Pos>({ x: 16, y: 0 });
  const angleRef = useRef<Angle>('front');

  /* اللف خطوة خطوة على الزوايا: قدام ← تلات أرباع ← جانبي ← ضهر.
     بيمر على صورة كل زاوية، ما بينقلبش في صورة واحدة. */
  const turnTo = useCallback(
    (from: Angle, to: Angle, right: boolean, done: () => void) => {
      const a = ANGLE_DEG[from];
      const b = ANGLE_DEG[to];
      if (a === b) {
        done();
        return;
      }
      let cur = a;
      const steps: Angle[] = [];
      for (let i = 0; i < 8 && cur !== b; i += 1) {
        cur = right ? (cur + 45) % 360 : (cur + 315) % 360;
        const hit = DEG_ANGLE.find(([d]) => d === cur);
        if (hit) steps.push(hit[1]);
      }
      if (!steps.length) {
        done();
        return;
      }
      steps.forEach((st, i) => {
        later(() => {
          const m: 1 | -1 = st === 'front' || st === 'back' ? 1 : right ? 1 : -1;
          facingRef.current = m;
          setFacing(m);
          show(`${st}_idle` as Pose);
          preloadPose(`${st}_idle` as Pose);
          if (i === steps.length - 1) later(done, TURN_MS);
        }, i * TURN_MS);
      });
    },
    [later],
  );

  /* مشي لمسافة حقيقية: السرعة ثابتة تقريبًا، فالخطوة القصيرة بتاخد وقت أقل. */
  const walkTo = useCallback(
    (target: Pos, then: () => void, speed = PACE) => {
      const dx = target.x - posRef.current.x;
      const dy = target.y - posRef.current.y;
      const dist = Math.hypot(dx, dy);
      const ms = Math.max(420, Math.round((dist / speed) * 1000));
      /* الزاوية من اتجاه المشي نفسه، والانعكاس من ناحية المشي. */
      const nextAngle = angleFor(dx, dy);
      const nextFacing = mirrorFor(nextAngle, dx);
      const from = angleRef.current;
      const begin = () => {
        angleRef.current = nextAngle;
        facingRef.current = nextFacing;
        setFacing(nextFacing);
        setMoveMs(ms);
        setPos(target);
        posRef.current = target;
        walkFrames(speed, nextAngle);
        later(() => {
          stopFrames();
          then();
        }, ms);
      };
      if (nextAngle !== from && dist > 8) turnTo(from, nextAngle, dx >= 0, begin);
      else begin();
    },
    [later, stopFrames, walkFrames, turnTo],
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

  /* ── الصوت: لمسة = بيتكلم، لمسة تانية = بيسمعك ───────────────────────
     كله من المتصفح: speechSynthesis للنطق وSpeechRecognition للسمع. لو الجهاز
     مفيهوش صوت عربي أو المتصفح مش بيدعم، البابل هو اللي بيقول الجملة وبس —
     مفيش رسالة خطأ ولا زرار ميت. */
  useEffect(() => {
    voiceOnRef.current = voiceOn;
    try {
      localStorage.setItem('dtu-hinkish-voice', voiceOn ? '1' : '0');
    } catch {
      /* التخزين مقفول: الاختيار بيفضل للجلسة بس */
    }
  }, [voiceOn]);

  const setVoiceState = useCallback((next: 'off' | 'speaking' | 'listening' | 'thinking') => {
    voiceRef.current = next;
    setVoice(next);
  }, []);

  const hushVoice = useCallback(() => {
    recRef.current?.abort();
    recRef.current = null;
    speakRef.current?.cancel();
    speakRef.current = null;
    stopLine();
    stopHankashSpeech();
    setVoiceState('off');
  }, [setVoiceState]);

  /* بينطق من التسجيلات اللي في التطبيق. مفيش صوت جهاز خالص:
     الجملة اللي ملهاش تسجيل بتظهر نص في البابل وبس. */
  const sayAloud = useCallback((line: string, then?: () => void) => {
    /* مفيش تسجيل للجملة؟ بننطقها بصوت الجهاز بدل ما تفضل نص بدون صوت. */
    if (!hasLine(line)) {
      setVoiceState('speaking');
      speakRef.current = null;
      void speakHankash(line, () => {
        setVoiceState('off');
        then?.();
      });
      return;
    }
    const handle = playLine(line, {
      onEnd: () => {
        speakRef.current = null;
        setVoiceState('off');
        then?.();
      },
      onError: () => {
        /* اتقفل الأوتوبلاي أو الملف مش موجود: نص وبس، من غير أي صوت بديل */
        speakRef.current = null;
        setVoiceState('off');
        then?.();
      }
    });
    speakRef.current = handle;
    if (handle) setVoiceState('speaking');
    else {
      setVoiceState('off');
      then?.();
    }
  }, [setVoiceState]);

  /* نفس الجملة: كتابة في البابل + صوت لو الصوت مفعّل وفيه تسجيل ليها. */
  const sayLine = useCallback((line: string, then?: () => void, feedback = false) => {
    say(line, then ?? (() => {}), feedback);
    if (voiceOnRef.current) sayAloud(line);
  }, [say, sayAloud]);

  const listenOnce = useCallback(() => {
    if (!speechRecognitionAvailable()) {
      setVoiceState('off');
      return;
    }
    stopLine();
    speakRef.current = null;
    setText('سامعك… اتكلم');
    setTyping(false);
    setOfferFeedback(false);
    setVoiceState('listening');

    const rec = createRecognizer({
      lang: 'ar-EG',
      onFinal: (heard) => {
        recRef.current = null;
        if (!heard) {
          setVoiceState('off');
          setText('');
          return;
        }
        setVoiceState('thinking');
        setText('ثانية…');
        void (async () => {
          try {
            // بنحمّل خدمة الأسئلة وقت الحاجة بس، عشان الصفحة الرئيسية تفضل خفيفة
            const { askDTUAssistant } = await import('../../services/aiService');
            const res = await askDTUAssistant(heard, [], 'chat', 'عام');
            const reply = speakableText(res.text || '');
            if (!reply) {
              setVoiceState('off');
              setText('مش قادر أرد دلوقتي');
              return;
            }
            const short = reply.length > 220 ? `${reply.slice(0, 220)}…` : reply;
            sayLine(short);
          } catch {
            setVoiceState('off');
            setText('النت مش ساعدني دلوقتي');
          }
        })();
      },
      onError: () => {
        recRef.current = null;
        setVoiceState('off');
        setText('');
      },
      onEnd: () => {
        recRef.current = null;
        if (voiceRef.current === 'listening') {
          setVoiceState('off');
          setText('');
        }
      }
    });

    if (!rec) {
      setVoiceState('off');
      setText('');
      return;
    }
    recRef.current = rec;
  }, [say, sayAloud, setVoiceState]);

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
    show(`${angleRef.current}_idle` as Pose);

    const vw = window.innerWidth;
    const baseLegs = vw >= 1200 ? 3 : vw >= 700 ? 3 : 2;
    const legs = baseLegs + (Math.random() < 0.35 ? 1 : 0);

    const leave = () => {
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
      const special: Pose | null = Math.random() < 0.5 ? null : Math.random() < 0.5 ? 'wave' : 'point';
      show(special ?? (`${angleRef.current}_idle` as Pose));
      setTailDown(posRef.current.y > 140);
      sayLine(line, () => {
        show(Math.random() < 0.5 ? 'celebrate' : 'shrug');
        later(() => {
          walkTo(spotNear(), () => talkAt(index + 1));
        }, 700);
      }, feedback);
    };

    /* الدخول: من برة الشاشة لأول نقطة، بنفس منطق الزوايا. */
    const first = spotNear();
    later(() => {
      setVisible(true);
      walkTo(first, () => talkAt(0), PACE_IN);
    }, 60);
  }, [edgePoint, later, pickLine, say, spotNear, stopFrames, walkFrames, walkTo]);

  /* على جهاز ضعيف: وضع واحد ثابت ونص، من غير أي حركة */
  const staticAppearance = useCallback(() => {
    if (stopped.current || busy() || document.hidden) {
      later(staticAppearance, 30_000);
      return;
    }
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const h = spriteRef.current?.offsetHeight || size.current.h;
    const w = spriteRef.current?.offsetWidth || size.current.w;
    /* الركن الشمال تحت على الموبايل واقع على «تركيز اليوم» وسطور الجدول.
       بندوّر على أول مكان فاضي من النص (يمين وشمال، من تحت لفوق)، ولو
       الصفحة كلها مليانة كلام بنسيب مكانه فاضي بدل ما نقعد على سطر. */
    let spot: Pos | null = null;
    let bestScore = Number.POSITIVE_INFINITY;
    for (let y = vh - NAV_H - h - 12; y >= HEADER_H + 6; y -= 20) {
      for (const x of [16, Math.max(16, vw - w - 16)]) {
        /* البابل ممكن يقف فوق الجسم أو تحته، فبنحسب الاتنين في المزاحمة
           عشان نختار مكان فيه مساحة كفاية للبابل كمان مش للجسم بس. */
        const score = textClashCount(new DOMRect(x - 12, y - 52, w + 24, h + 104));
        if (score === 0) { spot = { x, y }; bestScore = 0; break; }
        if (score < bestScore) { bestScore = score; spot = { x, y }; }
      }
      if (bestScore === 0) break;
    }
    if (!spot) spot = { x: 16, y: vh - NAV_H - h - 14 };
    show('front_idle' as Pose);
    setPos(spot);
    posRef.current = spot;
    setMoveMs(0);
    setVisible(true);
    /* قريب من أول الشاشة؟ البابل بيتقلب تحت الجسم، مش فوقه برة الشاشة. */
    setTailDown(spot.y > 220);
    setText(pickLine());
    setOfferFeedback(false);
    later(() => {
      setText('');
      setVisible(false);
      later(staticAppearance, 70_000);
    }, 8000);
  }, [isFreeSpot, later, pickLine]);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    /* الحركة متقفولة من إعدادات التليفون؟ الشخصية مش هتمشي، بس مش هتختفي:
       بتظهر ثابتة في مكانها، تقول جملة، وتقعد. الظهور مش حركة. */
    if (reducedMotion()) {
      setMounted(true);
      later(staticAppearance, 1200);
      return;
    }
    try {
      /* الإخفاء مؤقت: بنخزّن آخر ميعاد يختفي فيه. القيمة القديمة "1" معناها
         إخفاء دايم من النسخة اللي فاتت — بنعتبرها خلصت وبنرجّعه. */
      const raw = localStorage.getItem(STORAGE_KEY);
      const until = Number(raw || 0);
      if (until > Date.now()) return;
      if (raw) localStorage.removeItem(STORAGE_KEY);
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
      /* المسار الحرج: زاوية واحدة بس. الباقي بعد ما الصفحة تهدى. */
      preloadAngle('front');
      preloadPose('wave');
      setMounted(true);
      const rest = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void })
        .requestIdleCallback;
      const warm = () => {
        if (cancelled) return;
        if (rest) rest(preloadRest, { timeout: 8000 });
        else later(preloadRest, 6000);
      };
      later(warm, 7000);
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

  /* علامة الإخفاء بتخفيه نص ساعة وخلاص، وبعدها بيرجع لوحده.
     مفيش إخفاء دايم: اللي يدوس ✕ بالغلط ما يلاقيش حنكش اختفى للأبد. */
  const dismiss = useCallback(() => {
    stopped.current = true;
    clearAll();
    setVisible(false);
    setText('');
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now() + HIDE_FOR_MS));
    } catch {
      /* مش مشكلة: هو مخفي في الجلسة دي على الأقل */
    }
  }, [clearAll]);

  /* واقف على سطر مكتوب؟ بيتنحّى لوحده أول ما يلاقي مكان فاضي.
     الصفحة بتترسم بعد ما هو بيقف (الجدول والامتحانات بييجوا من بيانات)،
     فالنقطة اللي كانت فاضية وقت ما اختارها ممكن يطلع تحتها كلام بعدين.
     النص اللي الطالب بيقراه أهم من وقفته. */
  useEffect(() => {
    const id = window.setInterval(() => {
      if (stopped.current || busy() || document.hidden || !visibleRef.current) return;
      const here = posRef.current;
      if (isFreeSpot(here.x, here.y)) return;
      walkTo(spotNear(), () => {}, PACE);
    }, 6_000);
    return () => window.clearInterval(id);
  }, [isFreeSpot, spotNear, walkTo]);

  /* «صلّي على النبي ﷺ» كل 5 دقايق. التوقيت من التطبيق مش من الموديل:
     بنبص كل نص دقيقة، ولو فات 5 دقايق من آخر مرة بيقولها مرة واحدة.
     لو الصفحة في الخلفية أو فيه ديالوج/فورم مفتوح، بنستنى — عشان ما يتكدّسش
     وما يقطعش حاجة الطالب بيعملها. */
  useEffect(() => {
    const tick = () => {
      if (stopped.current || busy() || document.hidden) return;
      if (!salahDue()) return;
      markSalah();
      if (!visibleRef.current) staticAppearance();
      setText(SALAH_LINE);
    };
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [staticAppearance]);

  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
    /* زرار الإخفاء بيقعد 8px برة حد البابل الشمال، فلو البابل لزق في
       حرف الشاشة الزرار بيتقص. على الموبايل بنسيب 22px من الشمال. */
    const pad = narrow ? 22 : 8;
    const want = Math.min(Math.max(pad, center - bw / 2), Math.max(pad, window.innerWidth - bw - 8));
    setBubbleShift(want - (center - bw / 2));

    /* فوق كلام مكتوب؟ البابل بيتشال بدل ما يغطيه. بنقيس بس لما مكانه
       أو مقاسه يتغيّر فعلاً، عشان الكتابة حرف حرف ماتعملش مسح للصفحة كلها. */
    const r = el.getBoundingClientRect();
    const key = `${Math.round(r.left)}:${Math.round(r.top)}:${Math.round(r.width)}:${Math.round(r.height)}`;
    if (key !== overKey.current) {
      overKey.current = key;
      const clash = r.width > 1 ? textRectsUnder(r, el) : false;
      if (clash && narrow && !tailDown && !flipAbove) {
        setFlipAbove(true);
      } else {
        setOverText(clash);
      }
    }

    /* الخط العربي بيتحمّل بعد أول رسم، فسطر الكارت بيتمدد شمال بعد كده
       والبابل يبقى فوقه من غير ما حد يقيس تاني. بنعيد القياس بعد ما
       الخطوط تجهز، وكمان بعد 600 مللي للأمان. */
    let alive = true;
    const remeasure = () => {
      if (!alive) return;
      const box = el.getBoundingClientRect();
      if (box.width > 1) {
        const clash = textRectsUnder(box, el);
        if (clash && narrow && !tailDown && !flipAbove) setFlipAbove(true);
        else setOverText(clash);
      }
    };
    const t = setTimeout(remeasure, 600);
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(remeasure).catch(() => {});
    }
    return () => { alive = false; clearTimeout(t); };
  }, [text, pos.x, pos.y, tailDown, visible, flipAbove, narrow]);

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
  /* لمسة واحدة على حنكش:
     - ساكت → بيقول جملة بصوته (والبابل بيكتبها زي ما هو).
     - بيتكلم → بيسكت ويسمعك.
     - بيسمع → بيسكت.
     السحب زي ما هو: أي حركة أكتر من 55 بكسل بتبقى سحب مش لمسة. */
  const handleTap = useCallback(() => {
    if (!voiceOnRef.current) {
      /* الصوت مقفول: البابل بس، زي ما كان */
      clearAll();
      say(pickLine(), () => {}, false);
      return;
    }
    if (voiceRef.current === 'speaking') {
      hushVoice();
      listenOnce();
      return;
    }
    if (voiceRef.current !== 'off') {
      hushVoice();
      setText('');
      return;
    }
    clearAll();
    const line = pickLine();
    say(line, () => {}, false);
    sayAloud(line, () => {
      later(() => {
        if (!stopped.current) appearance();
      }, 9000);
    });
  }, [appearance, clearAll, hushVoice, later, listenOnce, pickLine, say, sayAloud]);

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
        saidDrag: false,
        lastX: e.clientX - here.x,
        lastT: performance.now(),
      };
      setMoveMs(0);
      setDragging(true);
      setOfferFeedback(false);
      setText('');
      /* بيتعلّق: إيديه فوق ودماغه مرفوعة، مش بوزة بتتبدل كل ربع ثانية */
      show('held');
      preloadPose('held');
      swing.current.angle = 0;
      swing.current.target = 0;
      swingLoop();
      /* مفيش كلام هنا: اللمسة العادية مش شيل. الكلام بيبدأ لما يتشال فعلاً. */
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
      const dist = Math.hypot(next.x - d.ox, next.y - d.oy);
      if (!d.said && dist > 55) {
        d.said = true;
        d.moved = true;
        sayLine(pick(PICKUP_LINES));
      } else if (d.said && !d.saidDrag && dist > 170) {
        d.saidDrag = true;
        sayLine(pick(DRAG_LINES));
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

      /* مسافة أقل من 55 بكسل = لمسة، مش سحب: بنرجّعه مكانه وبنشغّل الصوت */
      if (!d.moved) {
        const stayed = clampPos(posRef.current);
        posRef.current = stayed;
        setMoveMs(0);
        setPos(stayed);
        show(`${angleRef.current}_idle` as Pose);
        handleTap();
        return;
      }

      const landed = clampPos(posRef.current);
      posRef.current = landed;
      setMoveMs(0);
      setPos(landed);
      show(`${angleRef.current}_idle` as Pose);
      const vh = window.innerHeight;
      const line =
        landed.y < HEADER_H
          ? 'هنا فوق؟ أنا لسه صاحي، بس عالي أوي'
          : landed.y > vh - NAV_H - size.current.h - 40
            ? 'على الزراير؟ لأ شكراً، أنا أنزل تحت'
            : pick(DROP_LINES);
      sayLine(line, () => {
        later(() => {
          show(`${angleRef.current}_idle` as Pose);
          walkTo(spotNear(), () => {
            show('wave');
            sayLine(pickLine(), () => later(appearance, 9000));
          });
        }, 500);
      }, false);
    },
    [appearance, clampPos, handleTap, later, pickLine, say, show, spotNear, stopFrames, walkTo, swingLoop],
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
          width={SPRITE_W}
          height={SPRITE_H}
          decoding="async"
          loading="lazy"
          draggable={false}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`block w-auto select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{
            /* على الموبايل حنكش أصغر من الديسكتوب بس باين كشخصية: 72px
               عرض، مش نقطة. البابل بيتقلب فوق راسه لو مكانه تحت فوق كلام. */
            height: narrow ? MOBILE_H : SPRITE_H,
            width: narrow ? MOBILE_W : undefined,
            pointerEvents: visible ? 'auto' : 'none',
            touchAction: 'none',
            /* بيتكلم: نُطّة خفيفة مع الصوت، مش صورة ساكتة */
            animation: voice === 'speaking' ? 'hinkish-talk 360ms ease-in-out infinite' : undefined,
            /* الرسمة وشها شمال، فبنعكسها لما يمشي يمين. الانعكاس بيتحرك
               في 150 مللي عشان ما يعملش پوپ. */
            transform: `rotate(${tilt * facing}deg) scaleX(${facing})`,
            transition: dragging ? 'none' : 'transform 120ms ease-out',
            filter: dragging ? 'drop-shadow(0 6px 10px rgba(0,0,0,0.18))' : undefined,
            transformOrigin: dragging ? '50% 12%' : '50% 60%',
          }}
        />

        {visible && pose.startsWith('front') && (
          <HinkishLookLayer look={look} flip={facing} />
        )}

        {visible && (
          <button
            type="button"
            onClick={() => {
              const next = !voiceOn;
              setVoiceOn(next);
              /* فورًا مش مستنيين الإيفكت: الصوت بيتشغّل في نفس اللمسة */
              voiceOnRef.current = next;
              if (!next) {
                hushVoice();
                setText('');
                return;
              }
              const hello = 'أهلاً، أنا حنكش. بقيت بكلمك بصوتي';
              sayLine(hello);
            }}
            aria-label={voiceOn ? 'اقفل صوت حنكش' : 'شغّل صوت حنكش'}
            title={voiceOn ? 'اقفل صوت حنكش' : 'شغّل صوت حنكش'}
            className={`pointer-events-auto absolute bottom-0 right-0 grid h-5 w-5 place-items-center rounded-full border shadow-sm ${
              voiceOn ? 'border-brand bg-brand text-white' : 'border-hair bg-card text-muted-ink'
            }`}
          >
            {voiceOn ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
          </button>
        )}

        {visible && text && (
          <div
            ref={bubbleRef}
            dir="rtl"
            /* على الموبايل بابل صغير جوّه الكارت نفسه: 108px أقصى عرض ونص
               9.5px، عشان يقف في العمود الفاضي جنب جسم حنكش من غير ما يغطي
               سطر التاريخ. ومابيتخفيش على التليفون — ده الجهاز الأساسي. */
            className={`absolute left-1/2 z-10 w-max whitespace-normal break-words rounded-xl border border-hair bg-card text-center font-semibold text-ink shadow-sm ${
              narrow ? 'max-w-[108px] px-1.5 py-1 text-[9.5px] leading-tight' : 'max-w-[150px] px-2 py-1.5 text-[11px] leading-snug sm:max-w-[190px] sm:px-2.5 sm:text-[11.5px]'
            } ${overText ? 'invisible' : ''} ${
              tailDown || flipAbove ? 'bottom-full mb-2' : 'top-full mt-2'
            }`}
            style={{ transform: `translateX(calc(-50% + ${bubbleShift}px))` }}
          >
            {/* الذيل بيشاور على دماغه */}
            <span
              className={`absolute h-2 w-2 rotate-45 border-hair bg-card ${
                tailDown || flipAbove
                  ? '-bottom-1 -translate-x-1/2 border-b border-r'
                  : '-top-1 -translate-x-1/2 border-l border-t'
              }`}
              style={{ left: `calc(50% - ${bubbleShift}px)` }}
            />
            <span>{text}</span>
            {typing && <span className="ms-0.5 inline-block h-3 w-[2px] animate-pulse bg-ink align-middle" />}
            {voice === 'listening' && (
              <span className="ms-1 inline-flex items-center gap-0.5 align-middle">
                <span className="h-1 w-1 animate-pulse rounded-full bg-brand" />
                <span className="h-1 w-1 animate-pulse rounded-full bg-brand [animation-delay:150ms]" />
                <span className="h-1 w-1 animate-pulse rounded-full bg-brand [animation-delay:300ms]" />
              </span>
            )}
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
