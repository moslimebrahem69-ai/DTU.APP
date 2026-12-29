/* نطق جمل حنكش اللي ملهاش تسجيل جاهز.
   التسجيلات (hinkishVoice) هي الأساس، لكن أي جملة جديدة ملهاش ملف كانت بتظهر
   نص وبس من غير صوت. هنا بننطقها بصوت الجهاز، وبيرجّع سبب الفشل بدل ما يسكت. */

import { pickArabicVoice, speak, speechSynthesisAvailable, stopSpeaking, whenVoicesReady } from './voice';

export type SpeakResult = 'spoken' | 'no-voice' | 'unsupported';

/** صوت حنكش مفعّل؟ (المفتاح بتاع الشخصية: '0' بس هي اللي بتقفله) */
export function hankashVoiceOn(): boolean {
  try {
    return localStorage.getItem('dtu-hinkish-voice') !== '0';
  } catch {
    return true;
  }
}

/** بينطق النص بصوت عربي من الجهاز، وبينادي onDone في كل الحالات. */
export async function speakHankash(text: string, onDone?: () => void): Promise<SpeakResult> {
  const clean = String(text || '').trim();
  if (!clean) {
    onDone?.();
    return 'unsupported';
  }
  if (!speechSynthesisAvailable()) {
    onDone?.();
    return 'unsupported';
  }
  /* الأصوات في كروم أندرويد بتتحمّل بعد أول لحظة، فبنستنى قبل ما نحكم */
  await whenVoicesReady();
  if (!pickArabicVoice()) {
    onDone?.();
    return 'no-voice';
  }
  try {
    const handle = speak(clean, { onEnd: onDone, onError: () => onDone?.() });
    if (!handle) {
      onDone?.();
      return 'no-voice';
    }
    return 'spoken';
  } catch {
    /* أي عطل في النطق بيتقال للطالب، مش بيسكت */
    onDone?.();
    return 'no-voice';
  }
}

export function stopHankashSpeech(): void {
  stopSpeaking();
}
