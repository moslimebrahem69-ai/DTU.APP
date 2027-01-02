import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { Quiz, QuizQuestion } from '../data/quizzes/types';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/* ── اختبار من ملف الطالب ────────────────────────────────────────────────
   الطالب بيختار PDF من تليفونه، بنستخرج نصه، وبنبني منه أسئلة اختيار من
   متعدد من محتوى الملف نفسه بس. الأسئلة بتتحفظ على جهازه هو (مفيش سيرفر
   ومفيش نشر لحد تاني)، والاختبار بيفتح في نفس مشغّل الاختبارات وبيتصحح
   زي الباقي.

   لو الملف سكانر من غير طبقة نص، أو النص قليل جدًا، بنقولها صريحة وما
   بنخترعش أسئلة. */

const KEY = 'dtu-file-quizzes-v1';
const MAX_PAGES = 12;
const MIN_CHARS = 400;

export interface FileQuiz extends Quiz {
  fileName: string;
  createdAt: string;
}

type Store = Record<string, FileQuiz>;

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

function write(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* التخزين مقفول: الاختبار بيعيش في الجلسة بس */
  }
}

export function readFileQuizzes(): Store {
  return read();
}

export function listFileQuizzes(): FileQuiz[] {
  return Object.values(read()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getFileQuiz(id?: string): FileQuiz | undefined {
  if (!id) return undefined;
  return read()[id];
}

/** نص الملف: أول 12 صفحة، وبنوقف لو النص عدّى حد معقول. */
export async function extractPdfText(file: File): Promise<{ text: string; pages: number }> {
  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data, disableFontFace: true }).promise;
  const pages = Math.min(doc.numPages, MAX_PAGES);
  const parts: string[] = [];
  for (let n = 1; n <= pages; n += 1) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    const line = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (line) parts.push(line);
    if (parts.join(' ').length > 14000) break;
  }
  return { text: parts.join('\n\n'), pages: doc.numPages };
}

/* سقف طول الرسالة على السيرفر: أي رسالة أطول من ~4000 حرف بترجع too_long.
   فبنقسّم النص لأجزاء صغيرة، وكل جزء بيطلب منه أسئلته، وبنضم الناتج. */
const CHUNK = 2600;
const MAX_CHUNKS = 3;

function chunkText(text: string): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= CHUNK) return [clean];
  const parts: string[] = [];
  let rest = clean;
  while (rest.length > 0 && parts.length < MAX_CHUNKS) {
    if (rest.length <= CHUNK) {
      parts.push(rest);
      break;
    }
    let cut = rest.lastIndexOf('. ', CHUNK);
    if (cut < CHUNK * 0.5) cut = rest.lastIndexOf(' ', CHUNK);
    if (cut < CHUNK * 0.5) cut = CHUNK;
    parts.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  return parts;
}

const PROMPT = (text: string, count: number) => `اقرا النص ده وحوّله لأسئلة اختيار من متعدد.

قواعد صارمة:
- كل سؤال لازم تكون إجابته موجودة في النص نفسه. ممنوع أي سؤال من معرفة عامة أو من برّه النص.
- أربع اختيارات لكل سؤال، وواحد بس صح، ورقم الاختيار الصح في "correct" (0 للأول).
- الأسئلة بالإنجليزي لو النص إنجليزي، وبالعربي لو النص عربي.
- عدد الأسئلة ${count} بالكتير، ولو النص ما يكفيش، رجّع أقل — ممنوع تكمّل بأسئلة من عندك.
- رد بـ JSON بس، من غير أي كلام قبله أو بعده، بالشكل:
{"questions":[{"q":"...","options":["...","...","...","..."],"correct":0}]}

النص:
${text}`;

/* الموديل بيرجّع الشكل ده كتير: مصفوفة من غير أقواس كائنات،
   ["q":"...","options":[...],"correct":1,"q":"...", ...]. فبنقرا كل سؤال
   بنمطه (السؤال + الاختيارات + رقم الصح) بدل ما نعتمد على أقواس كاملة. */
const QUESTION_RE =
  /"(?:q|question)"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"options"\s*:\s*\[((?:[^\[\]\\]|\\.)*)\]\s*,\s*"correct"\s*:\s*(\d)/g;

function unescape(s: string): string {
  return s.replace(/\\"/g, '"').replace(/\\\\/g, '\\').replace(/\\n/g, ' ');
}

function parseQuestions(raw: string): { q: string; options: string[]; correct: number }[] {
  const out: { q: string; options: string[]; correct: number }[] = [];
  QUESTION_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = QUESTION_RE.exec(raw)) !== null) {
    const options = (m[2].match(/"(?:[^"\\]|\\.)*"/g) ?? []).map((s) => unescape(s.slice(1, -1)));
    const idx = Number(m[3]);
    if (options.length !== 4 || !Number.isInteger(idx) || idx < 0 || idx > 3) continue;
    out.push({ q: unescape(m[1]), options, correct: idx });
  }
  return out;
}

export class NoTextError extends Error {}
export class NoQuestionsError extends Error {}

/** يبني اختبار من نص الملف ويسجّله على جهاز الطالب. */
export async function buildQuizFromFile(file: File): Promise<FileQuiz> {
  const { text } = await extractPdfText(file);
  if (text.replace(/\s/g, '').length < MIN_CHARS) {
    throw new NoTextError();
  }

  const chunks = chunkText(text);
  const perChunk = Math.max(3, Math.round(9 / chunks.length));
  const collected: { q: string; options: string[]; correct: number }[] = [];
  const seenQ = new Set<string>();

  for (const chunk of chunks) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: PROMPT(chunk, perChunk), mode: 'chat', university: 'delta' }),
    });
    if (!res.ok) continue;
    const data = (await res.json()) as { text?: string };
    for (const item of parseQuestions(data.text ?? '')) {
      const key = item.q.trim().toLowerCase();
      if (seenQ.has(key)) continue;
      seenQ.add(key);
      collected.push(item);
    }
    if (collected.length >= 10) break;
  }

  const parsed = collected.slice(0, 10);
  if (parsed.length < 3) throw new NoQuestionsError();

  const questions: QuizQuestion[] = parsed.map((p, i) => ({
    id: `fq-${i + 1}`,
    prompt: p.q,
    promptEn: p.q,
    options: p.options,
    correct: p.correct,
    explanation: '',
    explanationEn: '',
  }));

  const id = `file-${Date.now().toString(36)}`;
  const quiz: FileQuiz = {
    id,
    title: `اختبار من: ${file.name}`,
    subtitle: `${questions.length} أسئلة من محتوى الملف نفسه`,
    course: 'من ملفك',
    courseId: '',
    kind: 'quiz',
    source: file.name,
    defaultLang: /[\u0600-\u06FF]/.test(questions[0].prompt) ? 'ar' : 'en',
    questions,
    fileName: file.name,
    createdAt: new Date().toISOString(),
  };
  const store = read();
  store[id] = quiz;
  write(store);
  return quiz;
}
