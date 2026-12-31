import { useSyncExternalStore } from 'react';

/**
 * المواد اللي الطالب فتحها فعلاً.
 *
 * المادة بتتحسب «اتفتحت» لما الطالب يدخل على موادها من صفحة الماتريال
 * (الرابط بيوصل صفحة الفرقة بـ#course-<id>). بنحفظ المعرّفات على الجهاز
 * نفسه، فبتفضل موجودة بعد الـreload ومن غير أي طلب للسيرفر.
 *
 * التخزين بيتقرا مرة واحدة، وأي تغيير بيبلّغ اللي مستمع، عشان السطر اللي
 * في الرئيسية يتحدّث من غير ما الصفحة تترّفرش.
 */

const STORAGE_KEY = 'dtu-subjects-opened-v1';

function read(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && id.length > 0))];
  } catch {
    return [];
  }
}

let state: string[] = read();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

/** بيتنادى مرة واحدة لما الطالب يفتح مواد مادة معيّنة. */
export function markSubjectOpened(courseId: string | null | undefined) {
  const id = String(courseId || '').trim();
  if (!id || state.includes(id)) return;
  state = [...state, id];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* التخزين مقفول: العدّاد يفضل في الذاكرة لحد ما التاب يقفل */
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const snapshot = () => state;

/** معرّفات المواد المفتوحة من غير hook — للحسابات اللي مش في كومبوننت. */
export function readOpenedSubjects(): string[] {
  return state;
}

/** معرّفات المواد المفتوحة، كـsnapshot مستقر لـuseSyncExternalStore. */
export function useOpenedSubjects(): string[] {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
