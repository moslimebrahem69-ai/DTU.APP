export type Lesson = { id: string; title: string };

let cache: Record<string, Lesson[]> | null = null;
let pending: Promise<Record<string, Lesson[]>> | null = null;

/** دروس الكورس بتيجي من ملف ثابت بيتحمّل أول مرة بس، ومش جزء من الـ bundle. */
export function loadLessons(): Promise<Record<string, Lesson[]>> {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    const url = `${import.meta.env.BASE_URL}youtube-lessons.json`;
    pending = fetch(url)
      .then((response) => (response.ok ? response.json() : { courses: {} }))
      .then((body: { courses?: Record<string, Lesson[]> }) => {
        cache = body?.courses ?? {};
        return cache;
      })
      .catch(() => {
        cache = {};
        return cache;
      });
  }
  return pending;
}
