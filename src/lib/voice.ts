/* الصوت في شات حنكش — كله من المتصفح نفسه: مفيش مكتبات صوت ولا موديلات تتحمل.

   - الإدخال: Web Speech API (SpeechRecognition) بالعربي المصري. شغال على كروم
     أندرويد وكروم ديسكتوب، ومش موجود على فايرفوكس وبعض المتصفحات — عشان كده كل
     حاجة هنا بترجّع null أو boolean بدل ما ترمي، والواجهة بتتصرف على الأساس ده.
   - الإخراج: speechSynthesis بصوت عربي من اللي متسطب على الجهاز. لو مفيش صوت
     عربي، بنسيب النص زي ما هو وبنقول للطالب، مش بنقرا عربي بلكنة إنجليزي.

   ملاحظة: على كروم أندرويد الصوت بيروح لسيرفرات جوجل للتحويل، فمحتاج نت. */

type RecognitionResultHandler = (text: string) => void;

type RecognizerOptions = {
  lang?: string;
  onFinal: RecognitionResultHandler;
  onEnd?: () => void;
  onError?: (code: string) => void;
};

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: unknown) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
};

function recognitionCtor(): (new () => RecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => RecognitionLike;
    webkitSpeechRecognition?: new () => RecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechRecognitionAvailable(): boolean {
  return Boolean(recognitionCtor());
}

export function speechSynthesisAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const synth = (window as unknown as { speechSynthesis?: { speak?: unknown } }).speechSynthesis;
  return Boolean(synth) && typeof synth?.speak === 'function';
}

export type Recognizer = { stop: () => void; abort: () => void };

export function createRecognizer({ lang = 'ar-EG', onFinal, onEnd, onError }: RecognizerOptions): Recognizer | null {
  const Ctor = recognitionCtor();
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finished = false;

  rec.onresult = (event: unknown) => {
    const e = event as { resultIndex?: number; results?: ArrayLike<{ isFinal?: boolean; 0?: { transcript?: string } }> };
    const results = e.results;
    if (!results) return;
    let text = '';
    let isFinal = false;
    for (let i = e.resultIndex ?? 0; i < results.length; i += 1) {
      const part = results[i];
      if (!part) continue;
      text += part[0]?.transcript ?? '';
      if (part.isFinal) isFinal = true;
    }
    if (isFinal && !finished) {
      finished = true;
      onFinal(text.trim());
    }
  };

  rec.onerror = (event: unknown) => {
    const e = event as { error?: string };
    if (finished) return;
    finished = true;
    onError?.(e.error ?? 'unknown');
  };

  rec.onend = () => {
    onEnd?.();
  };

  try {
    rec.start();
  } catch {
    return null;
  }

  return {
    stop: () => {
      try {
        rec.stop();
      } catch {
        /* اتقفل خلاص */
      }
    },
    abort: () => {
      try {
        rec.abort();
      } catch {
        /* اتقفل خلاص */
      }
    },
  };
}

/* ── الكلام ─────────────────────────────────────────────────────────────── */

const ARABIC = /^ar([-_]|$)/i;

/* الصوت بيتخزن بالاسم مش بالكائن. كائن الصوت بيبوظ لما قايمة الأصوات تتغير
   أو الصفحة ترجع من الكاش: إسناده لـutterance بيرمي
   «Failed to convert value to 'SpeechSynthesisVoice'». الاسم بيفضل صالح،
   وبنطابقه على قايمة الأصوات الحالية في لحظة النطق. */
const VOICE_NAME_KEY = 'dtu-voice-name';

export function saveVoiceName(name: string | null) {
  try {
    if (name) localStorage.setItem(VOICE_NAME_KEY, name);
    else localStorage.removeItem(VOICE_NAME_KEY);
  } catch {
    /* التخزين مقفول: بنكمل بالصوت الافتراضي */
  }
}

export function savedVoiceName(): string | null {
  try {
    return localStorage.getItem(VOICE_NAME_KEY);
  } catch {
    return null;
  }
}

/** صوت عربي من اللي على الجهاز. ar-EG الأول، وبعده أي عربي، ومفيش عربي = null. */
export function pickArabicVoice(preferredName?: string | null): SpeechSynthesisVoice | null {
  if (!speechSynthesisAvailable()) return null;
  const voices = window.speechSynthesis.getVoices() ?? [];
  /* الاسم المحفوظ الأول — بس لو لسه موجود في القايمة الحالية */
  const name = preferredName ?? savedVoiceName();
  if (name) {
    const match = voices.find((v) => v.name === name);
    if (match) return match;
  }
  const arabic = voices.filter((v) => ARABIC.test(v.lang));
  if (!arabic.length) return null;
  return arabic.find((v) => /^ar[-_]EG/i.test(v.lang)) ?? arabic[0];
}

/** الأصوات بتتحمّل بعد أول لحظة في كروم، فبنستنى حدث voiceschanged لو لسه فاضي. */
export function whenVoicesReady(timeoutMs = 1200): Promise<SpeechSynthesisVoice[]> {
  if (!speechSynthesisAvailable()) return Promise.resolve([]);
  const synth = window.speechSynthesis;
  const now = synth.getVoices() ?? [];
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      synth.removeEventListener('voiceschanged', finish);
      resolve(synth.getVoices() ?? []);
    };
    synth.addEventListener('voiceschanged', finish);
    window.setTimeout(finish, timeoutMs);
  });
}

/** النص اللي بيتقرا: من غير ماركداون ولا إيموجي ولا لينكات ولا كود. */
export function speakableText(markdown: string): string {
  return String(markdown ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[*_#>~|]+/g, ' ')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .replace(/[•·]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type SpeakHandle = { cancel: () => void };

export type SpeakCallbacks = {
  onStart?: () => void;
  onEnd?: () => void;
  /** 'no-arabic-voice' | 'unsupported' | 'error' */
  onError?: (reason: string) => void;
};

export function speak(text: string, callbacks: SpeakCallbacks = {}): SpeakHandle | null {
  const clean = speakableText(text);
  if (!clean) {
    callbacks.onEnd?.();
    return null;
  }
  if (!speechSynthesisAvailable()) {
    callbacks.onError?.('unsupported');
    return null;
  }
  const voice = pickArabicVoice();
  if (!voice) {
    callbacks.onError?.('no-arabic-voice');
    return null;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  let utterance: SpeechSynthesisUtterance;
  try {
    utterance = new SpeechSynthesisUtterance(clean.slice(0, 3000));
    /* الصوت بيتحط بس لو لسه موجود في قايمة الجهاز دلوقتي: القايمة بتتغير
       (صوت اتشال، نظام اتحدّث)، والإسناد لكائن قديم بيرمي
       «Failed to set the 'voice' property». لو مش موجود بنكمل بالافتراضي. */
    const live = window.speechSynthesis
      .getVoices()
      .some((v) => v.voiceURI === voice.voiceURI || v.name === voice.name);
    if (live) {
      try {
        utterance.voice = voice;
      } catch {
        /* الصوت الافتراضي هو اللي هينطق */
      }
    }
    utterance.lang = voice.lang || 'ar-EG';
    utterance.rate = 1.03;
    utterance.pitch = 1;
  } catch {
    /* المتصفح رافض الصوت ده: بنقولها فشل بدل ما نرمي */
    callbacks.onError?.('error');
    return null;
  }

  let ended = false;
  const finish = (reason?: string) => {
    if (ended) return;
    ended = true;
    if (reason) callbacks.onError?.(reason);
    else callbacks.onEnd?.();
  };

  utterance.onstart = () => callbacks.onStart?.();
  utterance.onend = () => finish();
  utterance.onerror = (event: unknown) => {
    const e = event as { error?: string };
    finish(e.error === 'canceled' || e.error === 'interrupted' ? 'canceled' : 'error');
  };

  try {
    synth.speak(utterance);
  } catch {
    finish('error');
    return null;
  }

  return {
    cancel: () => {
      try {
        synth.cancel();
      } catch {
        /* خلاص */
      }
      finish('canceled');
    },
  };
}

export function stopSpeaking() {
  if (!speechSynthesisAvailable()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* خلاص */
  }
}
