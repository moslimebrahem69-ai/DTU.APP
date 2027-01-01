/* ── مسودة الورقة ─────────────────────────────────────────────────────────
   الامتحان المفتوح بيتحفظ على الجهاز أول ما الطالب يجاوب. لو الصفحة اتعملها
   reload (تحديث نسخة، أو إنقاذ من ملف ناقص)، بيرجع لنفس السؤال بنفس الإجابات
   بدل ما الورقة تتبخر. المسودة بتتمسح لما يسلّم أو يبدأ من جديد. */

const PREFIX = 'dtu-paper-draft-v1:';

export function readPaperDraft<T>(key: string): T | null {
  if (!key) return null;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writePaperDraft(key: string, value: unknown): void {
  if (!key) return;
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* التخزين ممتلئ أو مقفول: الورقة شغالة عادي، بس مش هتنجى من reload */
  }
}

export function clearPaperDraft(key: string): void {
  if (!key) return;
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* مفيش حاجة نعملها */
  }
}

/** الورقة اتقفلت: أي تحديث كان مستني يتطبق بعدها. */
export function announcePaperClosed(): void {
  try {
    window.dispatchEvent(new Event('dtu-exam-closed'));
  } catch {
    /* مش مشكلة */
  }
}
