import { useSyncExternalStore } from 'react';
import { getSupabase } from './supabaseLazy';

/**
 * تقدّم الطالب في الكورسات.
 *
 * المصدر الأول دايمًا الجهاز نفسه: التقدّم بيتحفظ في localStorage فورًا،
 * فالطالب يقدر يعلّم الدروس حتى لو النت قطع أو مش مسجّل دخول. لو فيه جلسة
 * Supabase، بنرفع نفس الصفوف على الجدول course_progress (RLS على
 * auth.uid()) وبناخد اتحاد اللي على السيرفر مع اللي على الجهاز.
 * أي فشل في المزامنة بيسكت: العلامة على الجهاز ما بتضيعش عشان السيرفر واقع.
 */

export type CourseProgress = Record<string, number[]>;

const STORAGE_KEY = 'dtu-course-progress-v1';

function read(): CourseProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: CourseProgress = {};
    for (const [courseId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(value)) continue;
      const indices = [...new Set(value.filter((n): n is number => Number.isInteger(n) && n >= 0))].sort((a, b) => a - b);
      if (indices.length) clean[courseId] = indices;
    }
    return clean;
  } catch {
    return {};
  }
}

let state: CourseProgress = read();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* مساحة ممتلئة أو وضع خاص: التقدّم يفضل في الذاكرة لحد ما يقفل التاب. */
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function commit(next: CourseProgress) {
  state = next;
  persist();
  emit();
  queueSync();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getSnapshot = () => state;

export function toggleLesson(courseId: string, index: number) {
  const current = state[courseId] ?? [];
  const next = current.includes(index) ? current.filter((n) => n !== index) : [...current, index].sort((a, b) => a - b);
  const copy = { ...state };
  if (next.length) copy[courseId] = next;
  else delete copy[courseId];
  commit(copy);
}

export function resetCourse(courseId: string) {
  if (!state[courseId]) return;
  const copy = { ...state };
  delete copy[courseId];
  commit(copy);
}

/* ── المزامنة ─────────────────────────────────────────────────────────── */

let syncTimer: ReturnType<typeof setTimeout> | null = null;

function queueSync() {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    void pushAll();
  }, 1500);
}

let sessionAttempt: Promise<string | null> | null = null;

/**
 * هوية الطالب على السيرفر.
 *
 * مفيش شاشة تسجيل دخول في المنصة: أول ما الطالب يفتح التطبيق بنجيب له جلسة
 * مجهولة من Supabase، فالسيرفر يعرف صاحب التقدّم من غير ما الطالب يعمل حاجة.
 * لو النداء فشل (نت قطع أو الخدمة مقفولة) بنرجع null، والعلامة على الجهاز
 * زي ما هي، ومحاولة تانية بتحصل مع أول علامة جديدة.
 */
export async function ensureSession(): Promise<string | null> {
  const supabase = await getSupabase();
  try {
    const { data } = await supabase.auth.getSession();
    const existing = data.session?.user.id;
    if (existing) return existing;
  } catch {
    /* بنكمل على المحاولة الجديدة تحت. */
  }
  if (!sessionAttempt) {
    sessionAttempt = supabase.auth
      .signInAnonymously()
      .then(({ data, error }) => {
        if (error || !data.session) {
          sessionAttempt = null;
          return null;
        }
        return data.session.user.id;
      })
      .catch(() => {
        sessionAttempt = null;
        return null;
      });
  }
  return sessionAttempt;
}

async function pushAll() {
  const userId = await ensureSession();
  if (!userId) return;
  const supabase = await getSupabase();
  const rows = Object.entries(state).map(([course_id, lessons_done]) => ({ user_id: userId, course_id, lessons_done }));
  if (!rows.length) return;
  try {
    await supabase.from('course_progress').upsert(rows, { onConflict: 'user_id,course_id' });
  } catch {
    /* بيسكت: العلامة على الجهاز هي الأصل. */
  }
}

/** بينزّل اللي على السيرفر، بيضمّه للي على الجهاز، وبعدين بيرفع الناتج. */
export async function pullProgress() {
  const userId = await ensureSession();
  if (!userId) return;
  const supabase = await getSupabase();
  try {
    const { data, error } = await supabase.from('course_progress').select('course_id, lessons_done');
    if (error || !data) return;
    const merged: CourseProgress = { ...state };
    let changed = false;
    for (const row of data as { course_id: string; lessons_done: number[] | null }[]) {
      const local = merged[row.course_id] ?? [];
      const remote = Array.isArray(row.lessons_done) ? row.lessons_done : [];
      const union = [...new Set([...local, ...remote])].sort((a, b) => a - b);
      if (union.length !== local.length) {
        merged[row.course_id] = union;
        changed = true;
      }
    }
    if (changed) {
      state = merged;
      persist();
      emit();
    }
    void pushAll();
  } catch {
    /* بيسكت. */
  }
}

export function useCourseProgress() {
  const progress = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { progress, toggleLesson, resetCourse };
}
