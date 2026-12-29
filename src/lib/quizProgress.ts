/* ── أفضل نتيجة لكل كويز، على الجهاز ───────────────────────────────────────
   النتيجة بتتحفظ في localStorage لأن ده رقم الطالب الشخصي على تليفونه؛
   مفيش حساب على السيرفر، والـ localStorage هو اللي بيعيش بين الجلسات. */

const KEY = 'dtu-quiz-best-v1';

export type BestScore = {
  score: number;
  total: number;
  at: string;
  attempts: number;
};

type Store = Record<string, BestScore>;

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

export function getBest(quizId: string): BestScore | null {
  return read()[quizId] ?? null;
}

/* كل النتايج المحفوظة مرة واحدة، للوحة التقدم */
export function getAllBest(): Store {
  return read();
}

/* بترجّع أفضل نتيجة بعد المحاولة دي، وبتفضل الأعلى دايماً. */
export function saveAttempt(quizId: string, score: number, total: number): BestScore {
  const store = read();
  const prev = store[quizId];
  const next: BestScore = {
    score: prev ? Math.max(prev.score, score) : score,
    total,
    at: new Date().toISOString(),
    attempts: (prev?.attempts ?? 0) + 1,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...store, [quizId]: next }));
  } catch {
    /* ignore */
  }
  return next;
}

export function formatPercent(score: number, total: number): string {
  if (!total) return '٠٪';
  return `${Math.round((score / total) * 100).toLocaleString('ar-EG')}٪`;
}
