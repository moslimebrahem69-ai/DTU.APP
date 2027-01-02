import { getSupabase } from './supabaseLazy';

/* ── قياس الاستخدام ──────────────────────────────────────────────────────
   كل حاجة هنا best-effort: بتتجمّع في الطابور، بتتبعت على دفعات، وأي خطأ
   بيتبلع في صمت. مفيش أي await في مسار الواجهة، فمفيش حاجة بتستنى الشبكة
   عشان الصفحة تفتح.

   اللي بنخزنه: مسار الصفحة، معرّف زائر عشوائي بيفضل على الجهاز، معرّف جلسة
   بيتبدّل بعد نص ساعة سكون، مقاس الشاشة، وهل التطبيق مفتوح كتطبيق متثبت.
   مفيش اسم ولا إيميل ولا IP ولا أي حاجة عن الطالب نفسه. */

const VISITOR_KEY = 'dtu-visitor-v1';
const SESSION_KEY = 'dtu-session-v1';
const SESSION_GAP_MS = 30 * 60 * 1000;
const FLUSH_EVERY_MS = 12_000;
const MAX_BATCH = 40;
const MAX_ERRORS_PER_SESSION = 15;

export type EventKind = 'view' | 'gate_view' | 'gate_submit' | 'error';

type QueuedEvent = {
  kind: EventKind;
  path: string;
  meta?: Record<string, unknown>;
};

let queue: QueuedEvent[] = [];
let timer: number | null = null;
let flushing = false;
let errorsSent = 0;
let started = false;

function randomId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function readStore(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStore(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* التخزين مقفول: نكمل بمعرّف في الذاكرة */
  }
}

let memoryVisitor = '';
function visitorId(): string {
  const stored = readStore(VISITOR_KEY);
  if (stored) return stored;
  if (!memoryVisitor) memoryVisitor = randomId();
  writeStore(VISITOR_KEY, memoryVisitor);
  return memoryVisitor;
}

let memorySession = '';
function sessionId(): string {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { id?: string; at?: number };
      if (parsed.id && typeof parsed.at === 'number' && now - parsed.at < SESSION_GAP_MS) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ id: parsed.id, at: now }));
        return parsed.id;
      }
    }
    const id = randomId();
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id, at: now }));
    return id;
  } catch {
    if (!memorySession) memorySession = randomId();
    return memorySession;
  }
}

function isStandalone(): boolean {
  try {
    if (window.matchMedia?.('(display-mode: standalone)').matches) return true;
    return (navigator as unknown as { standalone?: boolean }).standalone === true;
  } catch {
    return false;
  }
}

function schedule(ms: number) {
  if (timer !== null) return;
  timer = window.setTimeout(() => {
    timer = null;
    void flush();
  }, ms);
}

function enqueue(event: QueuedEvent) {
  queue.push(event);
  if (queue.length >= MAX_BATCH) {
    void flush();
    return;
  }
  schedule(FLUSH_EVERY_MS);
}

/** بيبعت اللي في الطابور. بيتبلع أي خطأ، ومش بيتبعت أكتر من مرة في نفس اللحظة. */
export async function flush(): Promise<void> {
  if (flushing || queue.length === 0) return;
  flushing = true;
  const supabase = await getSupabase();
  const batch = queue.splice(0, MAX_BATCH);
  const vid = visitorId();
  const sid = sessionId();
  const standalone = isStandalone();
  const w = typeof window !== 'undefined' ? window.innerWidth : null;
  const h = typeof window !== 'undefined' ? window.innerHeight : null;

  try {
    await supabase.from('app_events').insert(
      batch.map((event) => ({
        kind: event.kind,
        path: event.path.slice(0, 200),
        visitor_id: vid,
        session_id: sid,
        w,
        h,
        standalone,
        meta: event.meta ?? null,
      }))
    );
  } catch {
    /* القياس عمره ما بيكسر التطبيق */
  } finally {
    flushing = false;
    if (queue.length > 0) schedule(4000);
  }
}

function currentPath(): string {
  try {
    return window.location.pathname + window.location.search;
  } catch {
    return '/';
  }
}

/** زيارة صفحة. بتتنادى من Layout عند كل تغيير مسار. */
export function trackView(path?: string) {
  enqueue({ kind: 'view', path: path ?? currentPath() });
}

/** خطوة في بوابة التسجيل: ظهرت، أو اتسلّمت. */
export function trackGate(step: 'gate_view' | 'gate_submit') {
  enqueue({ kind: step, path: currentPath() });
}

/* تكرار نفس الخطأ في نفس الجلسة بيتحسب، مش بيتبعت تاني: السجل يفضل
   مقروء، والعدد بيتبعت مع أول صف. */
const errorSignatures = new Map<string, number>();

/** بنبني رسالة من أي حاجة اترمت: Error، نص، كائن، أو حتى undefined. */
function describeThrown(value: unknown): { message: string; stack: string | null; raw: string } {
  try {
    if (value instanceof Error) {
      return {
        message: value.message || value.name || 'Error',
        stack: value.stack ? String(value.stack).slice(0, 600) : null,
        raw: `${value.name}`.slice(0, 80),
      };
    }
    if (typeof value === 'string') return { message: value, stack: null, raw: 'string' };
    if (value === undefined) return { message: 'undefined thrown', stack: null, raw: 'undefined' };
    if (value === null) return { message: 'null thrown', stack: null, raw: 'null' };
    const json = JSON.stringify(value);
    return {
      message: (json && json !== '{}' ? json : Object.prototype.toString.call(value)).slice(0, 400),
      stack: null,
      raw: typeof value,
    };
  } catch {
    return { message: 'unserialisable thrown value', stack: null, raw: typeof value };
  }
}

/** نسخة البندل اللي الطالب شغّال عليها: أهم حاجة عشان نعرف الخطأ قديم ولا لسه. */
function bundleName(): string | null {
  try {
    const script = document.querySelector('script[src*="/assets/index-"]') as HTMLScriptElement | null;
    const src = script?.src ?? '';
    const match = /assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(src);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

/** خطأ في المتصفح. محدود بعدد عشان ما يغرقش الجدول. */
export function trackError(thrown: unknown, source?: string) {
  if (errorsSent >= MAX_ERRORS_PER_SESSION) return;
  const { message, stack, raw } = describeThrown(thrown);
  const signature = `${message}|${source ?? ''}`;
  const repeat = errorSignatures.get(signature) ?? 0;
  errorSignatures.set(signature, repeat + 1);
  if (repeat > 0) return;
  errorsSent += 1;
  enqueue({
    kind: 'error',
    path: currentPath(),
    meta: {
      message: message.slice(0, 400),
      stack,
      raw,
      source: source ? String(source).slice(0, 200) : null,
      route: currentPath().slice(0, 200),
      bundle: bundleName(),
      ua: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 160) : null,
    },
  });
}

/** بيتركّب مرة واحدة: بيسمع أخطاء الصفحة، وبيبعت الطابور قبل ما التبويب يقفل. */
export function startAnalytics() {
  if (started || typeof window === 'undefined') return;
  started = true;

  window.addEventListener('error', (event) => {
    trackError(event.error ?? event.message ?? 'error', event.filename);
  });
  window.addEventListener('unhandledrejection', (event) => {
    /* سبب الرفض ممكن يكون أي حاجة: Error، كائن، أو مفيش سبب خالص. */
    trackError(event.reason, 'promise');
  });
  window.addEventListener('pagehide', () => void flush());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flush();
  });
}

/**
 * الطالب قال إن رد حنكش غلط. بيتسجل في سجل الأخطاء نفسه اللي بتراجعه
 * من لوحة الأدمن: السؤال، الرد، والمادة. مفيش أي حاجة بتتبعت لخدمة تانية،
 * ومفيش أي بيانات شخصية: نفس معرّف الزائر العشوائي اللي القياس بيستخدمه.
 */
export async function reportWrongAnswer(input: {
  question: string;
  answer: string;
  subject: string;
}): Promise<boolean> {
  try {
    const supabase = await getSupabase();
    const { error } = await supabase.from('app_events').insert({
      kind: 'error',
      path: '/ai-tutor',
      visitor_id: visitorId(),
      session_id: sessionId(),
      w: typeof window !== 'undefined' ? window.innerWidth : null,
      h: typeof window !== 'undefined' ? window.innerHeight : null,
      standalone: isStandalone(),
      meta: {
        type: 'wrong_answer',
        subject: String(input.subject || '').slice(0, 60),
        question: String(input.question || '').slice(0, 800),
        answer: String(input.answer || '').slice(0, 1200),
      },
    });
    return !error;
  } catch {
    return false;
  }
}
