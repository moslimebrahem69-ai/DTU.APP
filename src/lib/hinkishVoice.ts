/* أصوات حنكش: ملفات صوت متسجّلة بتتحمّل من التطبيق نفسه.
   مفيش صوت الجهاز (speechSynthesis) هنا خالص — صوت المتصفح مرفوض.
   أي جملة ملفها مش موجود بتظهر كنص في البابل وبس، من غير أي صوت. */

const BASE = '/hinkish/voice/';

/** النص الحرفي زي ما هو في الكود ← اسم الملف جوه public/hinkish/voice */
export const HINKISH_LINES: Record<string, string> = {
  'أهلاً، أنا حنكش. بقيت بكلمك بصوتي': 'hello.mp3',
  'حد عاوزني؟ أنا موجود هنا': 'idle-01.mp3',
  'التايمر موجود فوق، استخدمه': 'idle-05.mp3',
  'هوشش... ركز': 'timer-shush.mp3',
  'خلصنا! برافو عليك': 'timer-done.mp3',
};

export function hasLine(text: string): boolean {
  return Boolean(HINKISH_LINES[text]);
}

/* عنصر صوت واحد بيتعاد استخدامه: تليفون بـ١ جيجا مش محتاج عنصر لكل جملة. */
let el: HTMLAudioElement | null = null;
let stopCurrent: (() => void) | null = null;

function audioEl(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!el) {
    el = new Audio();
    el.preload = 'auto';
    el.setAttribute('playsinline', '');
  }
  return el;
}

export type LineHandle = { cancel: () => void };

/** بيشغّل تسجيل الجملة لو موجود. بيرجع null لو مفيش ملف. */
export function playLine(
  text: string,
  callbacks: { onEnd?: () => void; onError?: (reason: string) => void } = {}
): LineHandle | null {
  const file = HINKISH_LINES[text];
  if (!file) return null;

  const a = audioEl();
  if (!a) return null;

  stopLine();

  let finished = false;
  const finish = (reason?: string) => {
    if (finished) return;
    finished = true;
    stopCurrent = null;
    if (reason) callbacks.onError?.(reason);
    else callbacks.onEnd?.();
  };

  a.onended = () => finish();
  a.onerror = () => finish('audio');
  a.src = `${BASE}${file}`;
  a.currentTime = 0;

  const playing = a.play();
  if (playing && typeof playing.catch === 'function') {
    playing.catch((err: unknown) => {
      const name = (err as { name?: string })?.name || '';
      // Autoplay مقفول أو الملف مش موجود: بنسكت، والبابل هو اللي بيقول
      finish(name === 'NotAllowedError' ? 'blocked' : 'audio');
    });
  }

  stopCurrent = () => {
    try {
      a.pause();
      a.currentTime = 0;
    } catch {
      /* خلاص */
    }
    finish('canceled');
  };

  return {
    cancel: () => {
      stopCurrent?.();
    },
  };
}

export function stopLine() {
  if (stopCurrent) stopCurrent();
}
