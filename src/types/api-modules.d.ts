/* ملفات api/ مكتوبة JavaScript عادي وبتتشارك بين السيرفر والمتصفح،
   فمحتاجة تعريف بسيط للـTypeScript. */
declare module '*_universities.js' {
  export const UNIVERSITIES_FACTS: string;
}
declare module '*_retrieval.js' {
  export function retrievalBlock(question: string): { block: string; matched: { id: string; score: number }[] };
  export function retrieve(question: string, options?: Record<string, unknown>): {
    chunks: unknown[];
    scored: { id: string; title: string; domain: string; score: number }[];
  };
  export function normalize(text: string): string;
}
