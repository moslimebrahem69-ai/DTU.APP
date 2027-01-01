import { useSyncExternalStore } from 'react';
import type { Training } from './trainings';

/* ── منبّهات الإعلانات: جوه التطبيق، مش ملف تقويم ─────────────────────────
   لكل إعلان منبّهين اختياريين: قبل الموعد بيوم، وقبل الموعد بساعة. الموعد
   هو آخر ميعاد تقديم لو موجود، وإلا ميعاد البدء. الاتنين بيوصلوا في الجرس
   (نفس مسار إشعارات التطبيق)، وكل واحد بيتفعّل ويتقفل لوحده.

   الإعلان اللي مالوش أي تاريخ مايتعرضش عليه منبّه، والواجهة بتقول كده صريح
   بدل ما الزرار يعمل حاجة من غير ما يقول. */

const KEY = 'dtu-reminders-v2';
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export type Lead = 'day' | 'hour';

export type Reminder = {
  trainingId: string;
  title: string;
  lead: Lead;
  /** الوقت اللي المنبّه بيظهر فيه */
  remindAt: string;
  /** الموعد اللي بيتحسب عليه */
  dueAt: string;
  /** «آخر ميعاد» أو «البداية» — بتظهر في نص الإشعار */
  dueKind: 'deadline' | 'start';
};

export const key = (trainingId: string, lead: Lead) => `${trainingId}:${lead}`;

function read(): Reminder[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r): r is Reminder =>
        Boolean(r) &&
        typeof (r as Reminder).trainingId === 'string' &&
        typeof (r as Reminder).remindAt === 'string' &&
        ((r as Reminder).lead === 'day' || (r as Reminder).lead === 'hour'),
    );
  } catch {
    return [];
  }
}

let state: Reminder[] = read();
const listeners = new Set<() => void>();

function emit() {
  state = [...state];
  listeners.forEach((l) => l());
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* التخزين مقفول: المنبّه بيفضل في الذاكرة لحد ما التاب يقفل */
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const snapshot = () => state;

export function reminderFor(trainingId: string, lead: Lead): Reminder | undefined {
  return state.find((r) => r.trainingId === trainingId && r.lead === lead);
}

export function hasReminder(trainingId: string): boolean {
  return state.some((r) => r.trainingId === trainingId);
}

/** الموعد اللي المنبّه بيتحسب عليه: آخر ميعاد تقديم، وإلا ميعاد البدء. */
export function reminderAnchor(t: Training): { dueAt: string; dueKind: 'deadline' | 'start' } | null {
  if (t.deadline) return { dueAt: t.deadline, dueKind: 'deadline' };
  if (t.starts_at) return { dueAt: t.starts_at, dueKind: 'start' };
  return null;
}

export function setReminder(t: Training, lead: Lead): Reminder | null {
  const anchor = reminderAnchor(t);
  if (!anchor) return null;
  const due = new Date(anchor.dueAt).getTime();
  if (!Number.isFinite(due)) return null;
  const offset = lead === 'day' ? DAY : HOUR;
  const remind = new Date(Math.max(Date.now(), due - offset)).toISOString();
  const next: Reminder = {
    trainingId: t.id,
    title: t.title,
    lead,
    remindAt: remind,
    dueAt: anchor.dueAt,
    dueKind: anchor.dueKind,
  };
  state = [...state.filter((r) => !(r.trainingId === t.id && r.lead === lead)), next];
  persist();
  emit();
  return next;
}

export function clearReminder(trainingId: string, lead: Lead) {
  if (!state.some((r) => r.trainingId === trainingId && r.lead === lead)) return;
  state = state.filter((r) => !(r.trainingId === trainingId && r.lead === lead));
  persist();
  emit();
}

/** المنبّهات اللي وقتها جه — اللي الجرس بيعرضها. */
export function dueReminders(now = Date.now()): Reminder[] {
  return state.filter((r) => {
    const at = new Date(r.remindAt).getTime();
    const due = new Date(r.dueAt).getTime();
    return Number.isFinite(at) && Number.isFinite(due) && at <= now && now <= due + DAY;
  });
}

export function useReminders(): Reminder[] {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function subscribeReminders(listener: () => void) {
  return subscribe(listener);
}
