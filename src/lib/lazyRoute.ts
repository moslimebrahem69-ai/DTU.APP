import { lazy, type ComponentType } from 'react';

/* ── تحميل صفحة على مراحل، مع إنقاذ لو الملف مش موجود ──────────────────────
   كل صفحة في التطبيق بتتحمّل في ملف لوحدها باسم فيه بصمة الديبلوي. الطالب
   اللي فاتح التطبيق من ديبلوي قديم (تاب مفتوح من يومين، أو أب مثبّت) لما
   يفتح صفحة جديدة بيطلب ملف من الديبلوي القديم، والسيرفر مابقاش عنده الملف
   ده، فالوعد بيرفض برسالة «Failed to fetch dynamically imported module»
   والصفحة بتقع.

   الحل: لو الفشل فشل تحميل ملف فعلاً، بنعمل reload واحد على الديبلوي الحالي
   بدل ما نسيب الطالب على صفحة مكسورة. مرة واحدة في الجلسة وبفاصل 30 ثانية
   على الأقل، عشان لو الملف نفسه بايظ مايبقاش فيه لوب ريفريش. */

const KEY = 'dtu-chunk-reload-at';
const MIN_GAP_MS = 30_000;

const CHUNK_ERROR =
  /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|failed to fetch|loading chunk .* failed|outdated optimize dep/i;

export function isChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return CHUNK_ERROR.test(message);
}

/** ريفريش واحد على الديبلوي الحالي. بيرجّع true لو الريفريش اتعمل فعلاً. */
export function reloadForNewBuild(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0) || 0;
    if (last && Date.now() - last < MIN_GAP_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* التخزين مقفول (تصفح خاص): بنعمل ريفريش مرة واحدة في الصفحة دي */
  }
  /* لو فيه hook بيقدر يمسح الكاشات ويفعّل الـworker الجديد، بنستخدمه:
     الريفريش لوحده بيرجع نفس القشرة القديمة من الكاش. */
  const force = (window as unknown as { __dtuForceUpdate?: () => void }).__dtuForceUpdate;
  if (force) {
    force();
    return true;
  }
  window.location.reload();
  return true;
}

/** lazy() اللي بيعمل ريفريش بدل ما يسيب صفحة مكسورة. */
export function lazyWithReload<T extends ComponentType<Record<string, never>> | ComponentType>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (error) {
      if (isChunkError(error) && reloadForNewBuild()) {
        /* الريفريش شغّال: بنستنى بدل ما نرسم شاشة خطأ في اللحظة اللي قبلها. */
        return await new Promise<never>(() => {});
      }
      throw error;
    }
  });
}
