// سجل دقائق التركيز — بيتكتب من التايمر وبيتقرا في الرئيسية.
// محلي على الجهاز، مفيش أي بيانات بتطلع منه.

const KEY = 'dtu-focus-log-v1';
const MAX_ENTRIES = 120;

export interface FocusEntry {
  /** YYYY-MM-DD */
  d: string;
  /** minutes */
  m: number;
}

export const DAILY_GOAL_MINUTES = 60;

function dayKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function readFocusLog(): FocusEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? (raw as FocusEntry[]) : [];
  } catch {
    return [];
  }
}

/** بتتنادى لما جلسة شغل تخلص (بومودورو أو تايمر عادي). */
export function addFocusMinutes(minutes: number): void {
  if (!Number.isFinite(minutes) || minutes <= 0) return;
  const today = dayKey();
  const log = readFocusLog();
  const last = log[log.length - 1];

  if (last && last.d === today) {
    last.m += Math.round(minutes);
  } else {
    log.push({ d: today, m: Math.round(minutes) });
  }

  try {
    localStorage.setItem(KEY, JSON.stringify(log.slice(-MAX_ENTRIES)));
  } catch {
    /* التخزين ممتلئ أو مقفول — مش مشكلة تخسر سطر إحصائي */
  }
}

export function todayFocusMinutes(now = new Date()): number {
  const today = dayKey(now);
  return readFocusLog()
    .filter((e) => e.d === today)
    .reduce((sum, e) => sum + (Number(e.m) || 0), 0);
}
