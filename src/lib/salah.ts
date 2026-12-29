/* «صلّي على النبي ﷺ» — تذكير ودود كل ٥ دقايق.
   التوقيت بيتحسب من التطبيق مش من الموديل: الموديل مش عارف الساعة كام،
   وسطر زي ده لو سابه للردود ممكن يتكرر أو ما يجيش خالص. */

export const SALAH_LINE = 'صلّي على النبي ﷺ';
export const SALAH_EVERY_MS = 5 * 60 * 1000;

const KEY = 'dtu-salah-at';

/** فات ٥ دقايق من آخر مرة؟ */
export function salahDue(): boolean {
  try {
    const last = Number(localStorage.getItem(KEY) || 0);
    return !last || Date.now() - last >= SALAH_EVERY_MS;
  } catch {
    return false;
  }
}

/** سجّل إن السطر اتقال دلوقتي، عشان ما يتقالش مرتين ورا بعض. */
export function markSalah(): void {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* مش مشكلة: التخزين مش متاح */
  }
}

/** السطر لو وقته جه، وغير كده فاضي. بينادى مرة واحدة في الرد. */
export function takeSalahLine(): string {
  if (!salahDue()) return '';
  markSalah();
  return SALAH_LINE;
}
