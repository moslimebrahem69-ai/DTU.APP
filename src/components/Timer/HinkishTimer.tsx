import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { playLine } from '../../lib/hinkishVoice';

/* ── حنكش على التايمر ──────────────────────────────────────────────────
   قعدة هادية في الشريط الفاضي تحت كارت المؤقت: مابيغطيش الأرقام ولا
   الأزرار ولا أي ليبل، ومابيعترضش أي لمسة على المحتوى.

   حالاته:
   - سرحان: بيتمشى شوية يمين وشمال في الشريط، بهدوء.
   - نايم: بعد دقيقة سكون، أو بالليل، وبيصحى بأي لمسة.
   - المؤقت شغال: بيسكت ويقف مكانه، ويقول «هوشش... ركز» مرة واحدة.
   - المؤقت خلص: احتفال صغير وبعدها يرجع سرحان.

   كل الحركة transform على عنصر ثابت: مفيش أي reflow ومفيش أي تأثير
   على الصفحة. */

type State = 'idle' | 'running' | 'sleep' | 'celebrate';

const SPRITE = 46;
const NAV_H = 84;
const IDLE_MS = 60_000;

const IDLE_LINES = ['أنا هنا لو احتجتني', 'خطوة خطوة وخلاص', 'خد نفسك وكمّل'];
const RUNNING_LINE = 'هوشش... ركز';
const DONE_LINE = 'خلصنا! برافو عليك';
const WAKE_LINES = ['صحيت! كمّل وأنا معاك', 'أنا صاحي، خد وقتك'];

function pose(name: string) {
  return `/hinkish/v2/${name}.webp`;
}

function lateNight() {
  const hour = new Date().getHours();
  return hour >= 23 || hour < 6;
}

export function HinkishTimer() {
  const [state, setState] = useState<State>(() => (lateNight() ? 'sleep' : 'idle'));
  const [x, setX] = useState(12);
  const [moving, setMoving] = useState(false);
  const [peek, setPeek] = useState(false);
  const [frame, setFrame] = useState(1);
  const [text, setText] = useState('');
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 640);
  const [mounted, setMounted] = useState(false);

  const idleSince = useRef(Date.now());
  const said = useRef(0);
  const timers = useRef<number[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  const say = useCallback((line: string, ms = 4200) => {
    setText(line);
    later(() => setText(''), ms);
    /* بينطق بس لو الصوت اتفعّل من زرار حنكش في الرئيسية، وبس لو الجملة مسجّلة */
    try {
      if (localStorage.getItem('dtu-hinkish-voice') === '1') playLine(line);
    } catch {
      /* التخزين مقفول: نص وبس */
    }
  }, [later]);

  /* الشريط الفاضي تحت الكارت: على الشمال أو اليمين، ومابيتحركش لأعلى منه */
  /* مكانه: الشريط الفاضي اللي الصفحة محجوزاه تحت الكارت، فوق شريط التنقّل.
     الأرقام وأزرار البدء/الإيقاف/التعيين فوق خالص، فهو مابيوصلهمش. */
  const bandY = () => window.innerHeight - NAV_H - SPRITE - 8;

  const place = useCallback((toX: number, walk = false) => {
    setMoving(walk);
    setX(toX);
    if (walk) {
      let f = 1;
      const spin = window.setInterval(() => {
        f = f === 4 ? 1 : f + 1;
        setFrame(f);
      }, 180);
      timers.current.push(spin);
      later(() => {
        window.clearInterval(spin);
        setMoving(false);
        setFrame(1);
      }, 1100);
    }
  }, [later]);

  useEffect(() => {
    setMounted(true);
    const onResize = () => setNarrow(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, []);

  /* مفيش تمشّي هنا: أي مشوار في الشريط بيعدّي على زرار. بدلها بيتنفّس:
     بيبدّل بين قعدة وبصّة كل شوية، وده اللي بيدّي إحساس إنه عايش. */
  useEffect(() => {
    if (state !== 'idle') return;
    const beat = window.setInterval(() => {
      if (document.hidden) return;
      setPeek((p) => !p);
    }, 9000);
    return () => window.clearInterval(beat);
  }, [state]);

  /* النوم بعد سكون */
  useEffect(() => {
    if (state !== 'idle') return;
    const check = window.setInterval(() => {
      if (Date.now() - idleSince.current > IDLE_MS) setState('sleep');
    }, 5000);
    return () => window.clearInterval(check);
  }, [state]);

  /* المؤقت: بدأ / خلص */
  useEffect(() => {
    const onStart = () => {
      idleSince.current = Date.now();
      setState('running');
      if (Date.now() - said.current > 8000) {
        said.current = Date.now();
        say(RUNNING_LINE, 3200);
      }
    };
    const onFinish = () => {
      setState('celebrate');
      say(DONE_LINE, 5000);
      later(() => {
        idleSince.current = Date.now();
        setState('idle');
      }, 6000);
    };
    const onReset = () => {
      idleSince.current = Date.now();
      setState((prev) => (prev === 'running' ? 'idle' : prev));
    };
    window.addEventListener('dtu-timer-start', onStart);
    window.addEventListener('dtu-timer-finish', onFinish);
    window.addEventListener('dtu-timer-reset', onReset);
    return () => {
      window.removeEventListener('dtu-timer-start', onStart);
      window.removeEventListener('dtu-timer-finish', onFinish);
      window.removeEventListener('dtu-timer-reset', onReset);
    };
  }, [later, say]);

  const tap = () => {
    idleSince.current = Date.now();
    if (stateRef.current === 'sleep') {
      setState('idle');
      say(WAKE_LINES[Math.floor(Math.random() * WAKE_LINES.length)]);
      return;
    }
    if (stateRef.current === 'running') {
      say('ركز، أنا ساكت', 3000);
      return;
    }
    say(IDLE_LINES[Math.floor(Math.random() * IDLE_LINES.length)]);
  };

  if (!mounted) return null;

  const img = moving
    ? pose(`front_walk_${frame}`)
    : state === 'sleep'
      ? pose('sleep')
      : state === 'celebrate'
        ? pose('celebrate')
        : peek
          ? pose('peek')
          : pose('front_idle');

  return createPortal(
    <div
      aria-hidden="false"
      className="pointer-events-none fixed inset-0 z-30 select-none overflow-hidden"
    >
      <div
        className="absolute left-0 top-0"
        style={{
          transform: `translate3d(${x}px, ${bandY()}px, 0)`,
          transition: 'transform 1000ms ease-in-out',
          willChange: 'transform',
        }}
      >
        <button
          type="button"
          onClick={tap}
          aria-label="حنكش — المسني"
          className="pointer-events-auto block cursor-pointer bg-transparent p-0"
          style={{ width: SPRITE, height: SPRITE }}
        >
          <img
            src={img}
            alt=""
            width={SPRITE}
            height={SPRITE}
            draggable={false}
            className="block h-full w-full select-none object-contain"
          />
        </button>

        {text && (
          <div
            dir="rtl"
            className={`absolute z-10 w-max max-w-[170px] rounded-xl border border-hair bg-card px-2.5 py-1.5 text-center text-[11.5px] font-semibold leading-snug text-ink shadow-sm ${
              narrow ? 'left-full top-1/2 ms-2 -translate-y-1/2' : 'bottom-full left-1/2 mb-2 -translate-x-1/2'
            }`}
          >
            {text}
          </div>
        )}

        {state === 'sleep' && !text && (
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[11px] font-bold text-muted-ink">
            z z z
          </span>
        )}
      </div>
    </div>,
    document.body,
  );
}
