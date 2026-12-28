/* أصوات حنكش: ملفات صوت متسجّلة بتتحمّل من التطبيق نفسه.
   مفيش صوت الجهاز (speechSynthesis) هنا خالص — صوت المتصفح مرفوض.
   أي جملة ملفها مش موجود بتظهر كنص في البابل وبس، من غير أي صوت. */

const BASE = '/hinkish/voice/';

/** النص الحرفي زي ما هو في الكود ← اسم الملف جوه public/hinkish/voice */
export const HINKISH_LINES: Record<string, string> = {
  'أهلاً، أنا حنكش. بقيت بكلمك بصوتي': 'hello.mp3',
  'حد عاوزني؟ أنا موجود هنا': 'idle-01.mp3',
  'الماتريال محتاجة منك نص ساعة تركيز': 'idle-02.mp3',
  'ذاكر شوية وبعدين ارتاح، مش العكس': 'idle-03.mp3',
  'فيه امتحانات قربت… أنا بس بقول': 'idle-04.mp3',
  'التايمر موجود فوق، استخدمه': 'idle-05.mp3',
  'لو تعبت، اقفل كل حاجة ونام بدري': 'idle-06.mp3',
  'حمّلت الماتريال على جهازك؟ بتفتح من غير نت': 'idle-07.mp3',
  'أنا مش بزعجك، أنا بس بمر': 'idle-08.mp3',
  'مذاكرة ٢٥ دقيقة وراحة ٥، مش كلامي ده': 'idle-09.mp3',
  'الشيتات اللي في الفولدر مش هتحل نفسها': 'idle-10.mp3',
  'خد نفس… وابدأ من أول صفحة': 'idle-11.mp3',
  'أنا هنا لو احتجت حاجة، ومش هقعد كتير': 'idle-12.mp3',
  'قولي إيه اللي ناقص، بجد بسمع': 'feedback-01.mp3',
  'حاجة مضايقاك في المنصة؟ اكتبها': 'feedback-02.mp3',
  'رأيك بيظبط اللي بعده، قوله': 'feedback-03.mp3',
  'انزلني! أنا مش لعبة': 'pickup-01.mp3',
  'إيدك… إيدك، أنا بتحرك لوحدي': 'pickup-02.mp3',
  'يا ساتر، أنا باطير': 'pickup-03.mp3',
  'لأ لأ، أنا لسه مش جاهز للسفر': 'pickup-04.mp3',
  'بطّأ شوية، أنا بتلخبط': 'drag-01.mp3',
  'خدني فين؟ ده مش مكاني': 'drag-02.mp3',
  'أنا مش فأر تجارب يا عم': 'drag-03.mp3',
  'أنا مش شايف حاجة من هنا': 'drag-04.mp3',
  'أه… نزلت على رجلي، الحمد لله': 'drop-01.mp3',
  'كده أحسن، شكراً': 'drop-02.mp3',
  'لسه مش متأكد إني مبسوط، بس ماشي': 'drop-03.mp3',
  'أنا هكمل مشي كأن حاجة ما حصلتش': 'drop-04.mp3',
  'هنا فوق؟ أنا لسه صاحي، بس عالي أوي': 'drop-top.mp3',
  'على الزراير؟ لأ شكراً، أنا أنزل تحت': 'drop-nav.mp3',
  'سامعك… اتكلم': 'listening.mp3',
  'ثانية…': 'thinking.mp3',
  'مش قادر أرد دلوقتي': 'error-reply.mp3',
  'النت مش ساعدني دلوقتي': 'error-net.mp3',
  'أنا هنا لو احتجتني': 'timer-idle-01.mp3',
  'خطوة خطوة وخلاص': 'timer-idle-02.mp3',
  'خد نفسك وكمّل': 'timer-idle-03.mp3',
  'هوشش... ركز': 'timer-shush.mp3',
  'خلصنا! برافو عليك': 'timer-done.mp3',
  'صحيت! كمّل وأنا معاك': 'timer-wake-01.mp3',
  'أنا صاحي، خد وقتك': 'timer-wake-02.mp3',
  'ركز، أنا ساكت': 'timer-hush-tap.mp3',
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
