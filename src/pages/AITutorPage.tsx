import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles, Send, User, Loader2, Code, BookOpen, Calendar, Cpu, Wrench, Trash2, Copy, Check,
  Paperclip, FileText, X, RotateCcw, ChevronDown, Flag,
  Mic, Square, Volume2
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { reportWrongAnswer } from '../lib/analytics';
import { askDTUAssistant, type AiMode, type ChatMessage, type EngineeringSubject } from '../services/aiService';
import { ChatMarkdown } from '../components/Common/ChatMarkdown';
import { classifyFile, imageToDataUrl, pdfToPageImages, readTextFile, MAX_PAGES_PER_REQUEST } from '../lib/fileRead';
import { useTheme } from '../contexts/ThemeContext';
import {
  createRecognizer, speechRecognitionAvailable, speechSynthesisAvailable,
  speak, stopSpeaking, type Recognizer, type SpeakHandle
} from '../lib/voice';

interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  isImage: boolean;
  /* رابط مؤقت للعرض في نفس الجلسة بس. الملف نفسه ما بيتقراش في الذاكرة. */
  url?: string;
  /* الملف الأصلي في الذاكرة لحد الإرسال: بيتقرا ساعتها، وما بيتحفظش في المتصفح. */
  raw?: File;
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
  error?: boolean;
  attachments?: Attachment[];
}

const TEMPLATE_PROMPTS: Array<{ icon: typeof BookOpen; title: string; prompt: string; mode: AiMode }> = [
  { icon: BookOpen, title: 'اشرح موضوع', mode: 'explain', prompt: 'اشرح لي الـ PID controller من الأساسيات مع مثال عملي من الميكاترونكس.' },
  { icon: Wrench, title: 'حل مسألة', mode: 'solve', prompt: 'حل لي المسألة دي خطوة بخطوة: أسطوانة هيدروليك ضغطها 100 بار وقطرها 50 مم. احسب قوة الدفع.' },
  { icon: Sparkles, title: 'اختبار سريع', mode: 'quiz', prompt: 'اعمللي 10 أسئلة MCQ عن PLC مع الإجابات في النهاية.' },
  { icon: BookOpen, title: 'بطاقات مراجعة', mode: 'flashcards', prompt: 'أنشئ Flashcards مختصرة لمراجعة أساسيات Pneumatics.' },
  {
    icon: Code,
    title: 'شرح كود C++ / Matlab',
    mode: 'explain',
    prompt: 'عندي مشكلة في كود التحكم، اشرح لي طريقة استخدام الأراي (Arrays) في C++ للتحكم في الحساسات بأسلوب بسيط.'
  },
  {
    icon: Cpu,
    title: 'PLC والـ Ladder',
    mode: 'explain',
    prompt: 'اشرح لي الفرق بين الـ Latch والـ Unlatch في برمجة الـ PLC مع مثال عملي لتشغيل محرك.'
  },
  {
    icon: Wrench,
    title: 'نيوماتيك وهيدروليك',
    mode: 'explain',
    prompt: 'اشرح لي المكونات الأساسية لدائرة هيدروليكية بسيطة ووظيفة كل صمام (Valves).'
  },
  {
    icon: Calendar,
    title: 'خطة مذاكرة للأسبوع',
    mode: 'explain',
    prompt: 'اقترح لي خطة مذاكرة متوازنة لمواد الفرقة الثانية ميكاترونكس (PLC، هيدروليك، تحكم بالحاسبات).'
  }
];

const SUBJECTS: EngineeringSubject[] = ['عام', 'PLC', 'Computer Control', 'MATLAB', 'Materials Selection', 'Pneumatics & Hydraulics', 'PCB', 'Electromechanical Maintenance', 'Mechatronics Systems', 'Capstone Design', 'Entrepreneurship', 'Manufacturing Technology'];

/* وش حنكش من الرسمة الأمامية، مش أيقونة روبوت عامة */
const HINKISH_FACE = '/hinkish/avatar.webp';

/* كل مادة ليها محادثتها. التخزين محلي، مفيش سيرفر. */
const THREADS_KEY = 'dtu-chat-threads-v1';
type Threads = Record<string, Message[]>;

function nowTime() {
  return new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}

function welcomeMessage(subject: string): Message {
  return {
    id: `welcome-${subject}`,
    sender: 'ai',
    text: subject === 'عام'
      ? 'أهلاً بيك في حنكش\nاسألني في أي مادة، وأنا معاك.'
      : `أهلاً بيك في حنكش\nالمحادثة دي عن ${subject}. اسألني وأنا معاك.`,
    time: nowTime()
  };
}

function loadThreads(): Threads {
  try {
    const raw = localStorage.getItem(THREADS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as Threads;
  } catch {
    /* تخزين تالف أو ممنوع: بنبدأ من جديد */
  }
  return {};
}

export function AITutorPage() {
  const { animationsEnabled } = useTheme();
  const [threads, setThreads] = useState<Threads>(() => loadThreads());
  const [subject, setSubject] = useState<EngineeringSubject>('عام');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pending, setPending] = useState<Attachment[]>([]);
  /* ردود الطالب عليها «الرد ده غلط؟»: اتسجلت ولا الإرسال ما كملش */
  const [reported, setReported] = useState<Record<string, 'sent' | 'failed'>>({});
  const [searchParams, setSearchParams] = useSearchParams();

  /* وضع الصوت: بيتشغّل بزرار المايك بس — مفيش صوت بيبدأ لوحده.
     دوس، اتكلم، الكلام بيتبعت لوحده، والرد بيتقرا بصوت عالي وبعدين يسمعك تاني.
     الكتابة والإرسال زي ما هما في الشريط العادي. */
  const [voiceMode, setVoiceMode] = useState(false);
  const [voiceState, setVoiceState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const recognizerRef = useRef<Recognizer | null>(null);
  const speakRef = useRef<SpeakHandle | null>(null);
  const awaitingVoiceReply = useRef(false);
  const voiceModeRef = useRef(false);
  const sttAvailable = speechRecognitionAvailable();
  const ttsAvailable = speechSynthesisAvailable();

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  /* المحادثة المعروضة هي بتاعة المادة المختارة. لو أول مرة، بنفتحها برسالة الترحيب. */
  const messages = threads[subject] ?? [welcomeMessage(subject)];

  /* جاي من الرئيسية بسؤال جاهز؟ بنحطه في خانة الكتابة وبنشيله من الرابط
     عشان لو عمل refresh ما يتكررش. */
  useEffect(() => {
    const preset = searchParams.get('q');
    if (!preset) return;
    const wanted = searchParams.get('subject');
    if (wanted && (SUBJECTS as string[]).includes(wanted)) {
      setSubject(wanted as EngineeringSubject);
    }
    setInput(preset);
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.delete('subject');
    setSearchParams(next, { replace: true });
    // مرة واحدة عند الفتح: الرابط بيتنضّف بعدها فمش هيتنفذ تاني
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setThreads((prev) => (prev[subject] ? prev : { ...prev, [subject]: [welcomeMessage(subject)] }));
  }, [subject]);

  /* الحفظ: نص الرسالة + بيانات الملفات، من غير روابط المعاينة المؤقتة. */
  useEffect(() => {
    const plain: Threads = {};
    Object.entries(threads).forEach(([key, list]) => {
      plain[key] = list.map((m) => ({
        ...m,
        attachments: m.attachments?.map(({ url: _url, raw: _raw, ...rest }) => rest)
      }));
    });
    try {
      localStorage.setItem(THREADS_KEY, JSON.stringify(plain));
    } catch {
      /* المساحة اتملت أو التخزين ممنوع: الشات بيكمل في الجلسة بس */
    }
  }, [threads]);

  const setMessages = (updater: (list: Message[]) => Message[], forSubject: string) => {
    setThreads((prev) => {
      const list = prev[forSubject] ?? [welcomeMessage(forSubject)];
      return { ...prev, [forSubject]: updater(list) };
    });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const last = messages[messages.length - 1];
    const node = last?.sender === 'ai' && messages.length > 1 ? el.querySelector<HTMLElement>(`[data-msg="${last.id}"]`) : null;
    // A long answer starts at its top so it can be read from the beginning; everything else sticks to the bottom.
    el.scrollTo({ top: node ? Math.max(0, node.offsetTop - 12) : el.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const pickFiles = (files: FileList | null) => {
    if (!files || !files.length) return;
    const picked: Attachment[] = [];
    Array.from(files).slice(0, 3).forEach((file, index) => {
      picked.push({
        id: `${Date.now()}-${index}-${file.name}`,
        name: file.name,
        size: file.size,
        type: file.type,
        isImage: file.type.startsWith('image/'),
        /* معاينة الصور من الملف نفسه على القرص، مش نسخة في الذاكرة */
        url: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        raw: file
      });
    });
    setPending((prev) => [...prev, ...picked].slice(0, 3));
    if (fileRef.current) fileRef.current.value = '';
  };

  const removePending = (id: string) => {
    setPending((prev) => {
      const gone = prev.find((p) => p.id === id);
      if (gone?.url) URL.revokeObjectURL(gone.url);
      return prev.filter((p) => p.id !== id);
    });
  };

  /* قراءة المرفقات: صورة مصغّرة أو نص مستخرج. بيرجع كمان أي ملف ما اتقراش. */
  const readAttachments = async (files: Attachment[]) => {
    const images: string[] = [];
    const texts: string[] = [];
    const problems: string[] = [];
    let pagesNote = '';

    for (const file of files) {
      const raw = file.raw;
      if (!raw) continue;
      const kind = classifyFile(raw);
      try {
        if (kind === 'image') {
          if (images.length >= 3) problems.push('أقصى حاجة ٣ صور في المرة');
          else images.push(await imageToDataUrl(raw));
        } else if (kind === 'pdf') {
          /* الـPDF بيتقرا صور صفحات، فالعربي والسكانر بيشتغلوا */
          const room = Math.min(MAX_PAGES_PER_REQUEST - images.length, MAX_PAGES_PER_REQUEST);
          if (room <= 0) {
            problems.push('الصور وصلت الحد، ابعت الـPDF لوحده');
            continue;
          }
          const rendered = await pdfToPageImages(raw, 1, room);
          if (!rendered.pages.length) {
            problems.push('مش قادر أفتح الـPDF ده');
          } else {
            images.push(...rendered.pages);
            if (rendered.last < rendered.total) {
              pagesNote = `قريت الصفحات ${rendered.first}–${rendered.last} من ${rendered.total}، ولو عايز الباقي قوللي`;
            }
          }
        } else if (kind === 'text') {
          texts.push(`${file.name}:\n${await readTextFile(raw)}`);
        } else if (kind === 'office') {
          problems.push('مش قادر أقرا Word أو PowerPoint، حوّله PDF');
        } else {
          problems.push('مش قادر أفتح النوع ده من الملفات');
        }
      } catch {
        problems.push('مش قادر أفتح الملف ده');
      }
    }

    return { images, fileText: texts.join('\n\n'), problems, pagesNote };
  };

  /* متابعة عن صفحة معينة: بناخد رقم الصفحة من السؤال ونرسمها من نفس الـPDF
     اللي في المحادثة، من غير ما يرفعه تاني. */
  const pageFromQuery = (text: string) => {
    const match = text.match(/صفح(?:ة|ه)\s*(\d+)|page\s*(\d+)/i);
    const number = match ? Number(match[1] || match[2]) : NaN;
    return Number.isFinite(number) && number > 0 ? number : 0;
  };

  const threadPdf = (list: Message[]) => {
    for (let index = list.length - 1; index >= 0; index -= 1) {
      const found = list[index].attachments?.find((file) => file.raw && classifyFile(file.raw) === 'pdf');
      if (found?.raw) return found;
    }
    return null;
  };

  const handleSend = async (textToSend?: string, mode: AiMode = 'mechatronics') => {
    const query = (textToSend ?? input).trim();
    const files = pending;
    if ((!query && !files.length) || isLoading) return;

    const thread = subject;
    const attachments = files.length ? files : undefined;
    setPending([]);

    setMessages((list) => [...list, {
      id: `${Date.now()}-u`,
      sender: 'user',
      text: query,
      time: nowTime(),
      attachments
    }], thread);
    if (!textToSend) setInput('');

    setIsLoading(true);

    /* المرفقات بتتقرا هنا في المتصفح: الصورة بتتصغر والـPDF بيتحول نص */
    let read = attachments
      ? await readAttachments(attachments)
      : { images: [], fileText: '', problems: [], pagesNote: '' };

    /* سؤال عن صفحة بعد ما الملف اتبعت: بنرسم الصفحة دي ونبعتها */
    if (!attachments && query) {
      const pageNumber = pageFromQuery(query);
      const pdf = pageNumber ? threadPdf(threads[thread] ?? []) : null;
      if (pdf?.raw) {
        try {
          const rendered = await pdfToPageImages(pdf.raw, pageNumber, 1);
          if (rendered.pages.length) {
            read = { images: rendered.pages, fileText: '', problems: [], pagesNote: `صفحة ${rendered.first} من ${rendered.total}` };
          }
        } catch {
          /* لو الرسم فشل، بنكمل بالسؤال النصي عادي */
        }
      }
    }

    const readable = read.images.length > 0 || Boolean(read.fileText);

    /* مفيش حاجة اتقريت ومعندوش سؤال: بنقولها زي ما هي بدل ما نبعت للموديل */
    if (!query && !readable) {
      setMessages((list) => [...list, {
        id: `${Date.now()}-a`,
        sender: 'ai',
        text: read.problems[0] ? `${read.problems[0]}.` : 'مش قادر أفتح الملف ده.',
        time: nowTime()
      }], thread);
      setIsLoading(false);
      return;
    }

    const history: ChatMessage[] = (threads[thread] ?? []).map((message) => ({
      role: message.sender === 'user' ? 'user' : 'assistant',
      content: message.text
    })).filter((m) => m.content.trim().length > 0);

    const result = await askDTUAssistant(query, history, mode, subject, {
      images: read.images.length ? read.images : undefined,
      fileText: read.fileText || undefined
    });

    const notes = [read.problems[0], read.pagesNote].filter(Boolean);
    const note = notes.length ? ` (${notes.join(' · ')})` : '';

    setMessages((list) => [...list, {
      id: `${Date.now()}-a`,
      sender: 'ai',
      text: `${result.text}${note}`,
      error: !result.ok,
      time: nowTime()
    }], thread);
    setIsLoading(false);
  };

  /* ── الصوت ──────────────────────────────────────────────────────────── */

  const sendRef = useRef(handleSend);
  useEffect(() => {
    sendRef.current = handleSend;
  });
  useEffect(() => {
    voiceModeRef.current = voiceMode;
  }, [voiceMode]);

  const startVoiceTurnRef = useRef<() => void>(() => {});

  const speakMessage = useCallback((id: string, text: string, thenListen: boolean) => {
    stopSpeaking();
    setSpeakingId(id);
    speakRef.current = speak(text, {
      onStart: () => setVoiceState('speaking'),
      onEnd: () => {
        speakRef.current = null;
        setSpeakingId(null);
        setVoiceState('idle');
        /* بنستنى شوية قبل ما نفتح المايك تاني: آخر صوت من السماعة ممكن
           يتسجل على إنه كلام الطالب ويرجع يبعته تاني. */
        if (thenListen && voiceModeRef.current) {
          window.setTimeout(() => {
            if (voiceModeRef.current) startVoiceTurnRef.current();
          }, 700);
        }
      },
      onError: (reason) => {
        speakRef.current = null;
        setSpeakingId(null);
        setVoiceState('idle');
        if (reason === 'no-arabic-voice') {
          // مفيش صوت عربي على الجهاز: بنسيب النص ونقولها، مش بنقرا بلكنة غلط
          setVoiceNote('مفيش صوت عربي متسطب على الجهاز — الرد مكتوب قدامك.');
          setVoiceMode(false);
          return;
        }
        if (thenListen && voiceModeRef.current) startVoiceTurnRef.current();
      }
    });
  }, []);

  const startVoiceTurn = useCallback(() => {
    if (!sttAvailable || recognizerRef.current) return;
    stopSpeaking();
    setVoiceNote(null);
    setVoiceState('listening');
    const rec = createRecognizer({
      lang: 'ar-EG',
      onFinal: (text) => {
        recognizerRef.current = null;
        if (!text) {
          setVoiceState('idle');
          setVoiceNote('مسمعتش حاجة — دوس المايك تاني.');
          return;
        }
        awaitingVoiceReply.current = true;
        setVoiceState('thinking');
        void sendRef.current(text);
      },
      onError: (code) => {
        recognizerRef.current = null;
        setVoiceState('idle');
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setVoiceNote('محتاج إذن الميكروفون من إعدادات المتصفح.');
          setVoiceMode(false);
        } else if (code === 'no-speech') {
          setVoiceNote('مسمعتش حاجة — دوس المايك تاني.');
        } else if (code === 'network') {
          setVoiceNote('تحويل الكلام محتاج نت، والنت مش واصل دلوقتي.');
        } else {
          setVoiceNote('المايك مش شغال دلوقتي — اكتب سؤالك.');
        }
      },
      onEnd: () => {
        recognizerRef.current = null;
        setVoiceState((current) => (current === 'listening' ? 'idle' : current));
      }
    });
    if (!rec) {
      setVoiceState('idle');
      setVoiceNote('المتصفح ده مش بيدعم الكلام — اكتب سؤالك عادي.');
      return;
    }
    recognizerRef.current = rec;
  }, [sttAvailable]);

  useEffect(() => {
    startVoiceTurnRef.current = startVoiceTurn;
  }, [startVoiceTurn]);

  const stopVoice = useCallback(() => {
    recognizerRef.current?.abort();
    recognizerRef.current = null;
    speakRef.current?.cancel();
    speakRef.current = null;
    stopSpeaking();
    awaitingVoiceReply.current = false;
    setSpeakingId(null);
    setVoiceState('idle');
    setVoiceNote(null);
    setVoiceMode(false);
  }, []);

  const startVoiceMode = () => {
    if (!sttAvailable) return;
    setVoiceMode(true);
    startVoiceTurn();
  };

  /* الرد الجديد في وضع الصوت: بيتقرا لوحده، وبعد ما يخلص بيسمعك تاني */
  useEffect(() => {
    if (!voiceMode || isLoading || !awaitingVoiceReply.current) return;
    const last = messages[messages.length - 1];
    if (!last || last.sender !== 'ai') return;
    awaitingVoiceReply.current = false;
    if (!ttsAvailable) {
      setVoiceNote('مفيش صوت على الجهاز — الرد مكتوب قدامك.');
      return;
    }
    speakMessage(last.id, last.text, true);
  }, [messages, isLoading, voiceMode, speakMessage, ttsAvailable]);

  /* قفل الصفحة بيوقف المايك والكلام */
  useEffect(() => () => {
    recognizerRef.current?.abort();
    recognizerRef.current = null;
    stopSpeaking();
  }, []);

  /* إعادة السؤال اللي فشل: بنشيل فقاعة الخطأ وبنعيد نفس السؤال، من غير ما يكتبه تاني */
  const handleRetry = async (failedId: string) => {
    if (isLoading) return;
    const thread = subject;
    const list = threads[thread] ?? [];
    const index = list.findIndex((m) => m.id === failedId);
    if (index < 1) return;
    const previous = [...list.slice(0, index)].reverse().find((m) => m.sender === 'user');
    if (!previous || (!previous.text.trim() && !previous.attachments?.length)) return;

    setMessages((current) => current.filter((m) => m.id !== failedId), thread);
    setIsLoading(true);

    const history: ChatMessage[] = list.slice(0, Math.max(0, index - 1)).map((message) => ({
      role: message.sender === 'user' ? 'user' : 'assistant',
      content: message.text
    })).filter((m) => m.content.trim().length > 0);

    const read = previous.attachments?.length
      ? await readAttachments(previous.attachments)
      : { images: [], fileText: '', problems: [], pagesNote: '' };

    const result = await askDTUAssistant(previous.text, history, 'mechatronics', thread, {
      images: read.images.length ? read.images : undefined,
      fileText: read.fileText || undefined
    });
    const notes = [read.problems[0], read.pagesNote].filter(Boolean);
    const note = notes.length ? ` (${notes.join(' · ')})` : '';

    setMessages((current) => [...current, {
      id: `${Date.now()}-a`,
      sender: 'ai',
      text: `${result.text}${note}`,
      error: !result.ok,
      time: nowTime()
    }], thread);
    setIsLoading(false);
  };

  /* «الرد ده غلط؟»: بيسجّل السؤال والرد والمادة في سجل الأخطاء، وبيقول
     للطالب سطر واحد بس إنه اتسجل. مفيش أي خدمة خارجية ومفيش نافذة. */
  const handleWrongAnswer = async (messageId: string, answerText: string, index: number) => {
    if (reported[messageId]) return;
    const question =
      [...messages.slice(0, index)].reverse().find((m) => m.sender === 'user')?.text ?? '';
    const ok = await reportWrongAnswer({ question, answer: answerText, subject });
    setReported((prev) => ({ ...prev, [messageId]: ok ? 'sent' : 'failed' }));
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setThreads((prev) => ({ ...prev, [subject]: [welcomeMessage(subject)] }));
  };

  return (
    <div
      dir="rtl"
      className="-mx-4 flex h-[calc(100dvh-8.5rem-env(safe-area-inset-bottom))] flex-col gap-2 sm:mx-auto sm:w-full sm:max-w-3xl sm:gap-2.5 md:h-[calc(100dvh-7.5rem)] lg:max-w-4xl"
    >
      {/* Header */}
      <motion.div
        initial={animationsEnabled ? { y: 15, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        className="shrink-0 border-y border-border/80 bg-card px-3 py-2 sm:rounded-2xl sm:border sm:px-3.5 sm:py-2.5 sm:shadow-sm"
      >
        {/* سطر واحد: وشّه واسمه، وجنبه اختيار المادة في نفس السطر بدل ما ياخد سطر لوحده */}
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary/10">
            <img src={HINKISH_FACE} alt="" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-[13px] font-black leading-tight text-foreground sm:text-sm">حنكش</h1>
            <p className="truncate text-[10px] leading-tight text-muted-foreground sm:text-[11px]">
              مساعد طلاب DTU<span className="hidden sm:inline"> · أي سؤال، أي مادة</span>
            </p>
          </div>
          <div className="relative shrink-0">
            <BookOpen className="pointer-events-none absolute start-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <select
              value={subject}
              onChange={(event) => setSubject(event.target.value as EngineeringSubject)}
              aria-label="اختار المادة"
              title="المادة"
              className="h-11 w-[7.25rem] appearance-none truncate rounded-xl border border-border bg-background pe-6 ps-7 text-[12px] font-semibold text-foreground sm:w-[9rem]"
            >
              {SUBJECTS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute end-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          </div>
          {messages.length > 1 && (
            <button
              onClick={handleClearChat}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted/50 text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
              title={`مسح محادثة ${subject}`}
              aria-label={`مسح محادثة ${subject}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Main Chat Workspace */}
      <motion.div
        initial={animationsEnabled ? { y: 20, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex min-h-0 flex-1 flex-col overflow-hidden border-y border-border/80 bg-card sm:rounded-3xl sm:border sm:shadow-xl"
      >
        {/* Messages Scroll Area */}
        <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-6">
          {messages.map((msg, msgIndex) => (
            <div
              key={msg.id}
              data-msg={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-2xl ${
                  msg.sender === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-primary/15 bg-primary/10'
                }`}
              >
                {msg.sender === 'user' ? <User className="h-5 w-5" /> : <img src={HINKISH_FACE} alt="" className="h-full w-full object-contain" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`group relative min-w-0 px-3.5 py-3 sm:p-4 rounded-3xl space-y-1 text-sm leading-relaxed ${
                  msg.sender === 'ai' ? 'flex-1' : 'max-w-[85%]'
                } ${
                  msg.sender === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tl-none font-medium whitespace-pre-wrap'
                    : msg.error ? 'bg-amber-500/10 text-foreground border border-amber-500/30 rounded-tr-none' : 'bg-muted/60 text-foreground border border-border/60 rounded-tr-none'
                }`}
              >
                {msg.attachments?.length ? (
                  <div className="space-y-2 pb-1">
                    {msg.attachments.map((file) => (
                      file.isImage && file.url ? (
                        <img
                          key={file.id}
                          src={file.url}
                          alt={file.name}
                          className="max-h-40 w-auto max-w-full rounded-xl border border-border/40 object-cover"
                        />
                      ) : (
                        <div key={file.id} className="flex items-center gap-2 rounded-xl border border-border/50 bg-background/70 px-2.5 py-2 text-[11px] text-foreground">
                          <FileText className="h-4 w-4 shrink-0 text-primary" />
                          <span className="min-w-0 flex-1 truncate">{file.name}</span>
                          <span dir="ltr" className="shrink-0 font-mono text-[10px] text-muted-foreground">{`${Math.max(1, Math.round(file.size / 1024))} KB`}</span>
                        </div>
                      )
                    ))}
                  </div>
                ) : null}

                {msg.text ? (msg.sender === 'ai' ? <ChatMarkdown text={msg.text} /> : <div>{msg.text}</div>) : null}

                <div className="flex items-center justify-between gap-4 pt-1 text-[10px] opacity-70">
                  <span className="font-mono">{msg.time}</span>
                  {msg.sender === 'ai' && msg.text && (
                    <div className="flex items-center gap-1">
                      {ttsAvailable && !msg.error && (
                        <button
                          onClick={() => {
                            if (speakingId === msg.id) {
                              speakRef.current?.cancel();
                              setSpeakingId(null);
                              return;
                            }
                            speakMessage(msg.id, msg.text, false);
                          }}
                          className="hover:text-primary transition-colors cursor-pointer flex min-h-[32px] items-center gap-1 px-1"
                          title={speakingId === msg.id ? 'وقف القراءة' : 'اسمع الرد'}
                          aria-label={speakingId === msg.id ? 'وقف القراءة' : 'اسمع الرد'}
                        >
                          {speakingId === msg.id ? <Square className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                          <span>{speakingId === msg.id ? 'وقف' : 'اسمع'}</span>
                        </button>
                      )}
                      {msg.error && (
                        <button
                          onClick={() => handleRetry(msg.id)}
                          className="hover:text-primary transition-colors cursor-pointer flex min-h-[32px] items-center gap-1 px-1"
                          title="إعادة السؤال"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>جرّب تاني</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleCopyText(msg.text, msg.id)}
                        className="hover:text-primary transition-colors cursor-pointer flex min-h-[32px] items-center gap-1 px-1"
                        title="نسخ النص"
                      >
                        {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedId === msg.id ? 'تم النسخ' : 'نسخ'}</span>
                      </button>
                      {!msg.error && !msg.id.startsWith('welcome-') && (
                        <button
                          onClick={() => void handleWrongAnswer(msg.id, msg.text, msgIndex)}
                          disabled={Boolean(reported[msg.id])}
                          className={`flex min-h-[32px] items-center gap-1 px-1 transition-colors ${
                            reported[msg.id]
                              ? 'text-muted-foreground'
                              : 'hover:text-primary cursor-pointer'
                          }`}
                          title="بلّغ إن الرد غلط"
                          aria-label="بلّغ إن الرد غلط"
                        >
                          {reported[msg.id] === 'sent' ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <Flag className="h-3 w-3" />
                          )}
                          <span>
                            {reported[msg.id] === 'sent'
                              ? 'اتسجل، هنراجعه'
                              : reported[msg.id] === 'failed'
                                ? 'مقدرناش نسجله'
                                : 'الرد ده غلط؟'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-muted/40 border border-border/40 w-fit text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>جاري المعالجة وتوليد الإجابة الهندسية...</span>
            </div>
          )}
        </div>

        {/* Templates Prompt Bar */}
        {messages.length < 3 && (
          <div className="shrink-0 border-t border-border/40 bg-muted/10 px-3 py-2.5">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {TEMPLATE_PROMPTS.map((tp, i) => {
                const Icon = tp.icon;
                return (
                  <button
                    key={i}
                    onClick={() => handleSend(tp.prompt, tp.mode)}
                    className={`flex min-h-[44px] items-center gap-2 rounded-2xl border border-border/60 bg-background px-3 py-2 text-right text-[13px] leading-snug transition-colors hover:border-primary cursor-pointer ${
                      i >= 4 ? 'hidden sm:flex' : ''
                    }`}
                  >
                    <span className="shrink-0 rounded-lg bg-primary/10 p-1.5 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 font-bold text-foreground">{tp.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Attachments waiting to be sent */}
        {pending.length > 0 && (
          <div className="shrink-0 border-t border-border/40 bg-muted/10 px-3 pt-2">
            <div className="flex flex-wrap gap-2">
              {pending.map((file) => (
                <div key={file.id} className="flex max-w-full items-center gap-1.5 rounded-xl border border-border/60 bg-background px-2 py-1.5 text-[11px]">
                  {file.isImage && file.url ? (
                    <img src={file.url} alt="" className="h-7 w-7 rounded-md object-cover" />
                  ) : (
                    <FileText className="h-4 w-4 shrink-0 text-primary" />
                  )}
                  <span className="max-w-[120px] truncate">{file.name}</span>
                  <button onClick={() => removePending(file.id)} aria-label="شيل الملف" className="text-muted-foreground hover:text-destructive cursor-pointer">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* شريط وضع الصوت: كلام بس — مفيش إرسال، والمكتوب لسه موجود فوق */}
        {voiceMode && (
          <div className="flex shrink-0 items-center gap-3 border-t border-border/60 bg-card p-3 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
            <button
              onClick={() => {
                if (voiceState === 'listening') {
                  recognizerRef.current?.stop();
                  recognizerRef.current = null;
                  setVoiceState('idle');
                  setVoiceNote('وقفت السمع.');
                } else if (voiceState === 'speaking') {
                  speakRef.current?.cancel();
                  setSpeakingId(null);
                  setVoiceState('idle');
                } else {
                  startVoiceTurn();
                }
              }}
              aria-label={voiceState === 'listening' ? 'وقف السمع' : 'اتكلم'}
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-colors ${
                voiceState === 'listening'
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-primary/30 bg-primary/10 text-primary'
              }`}
            >
              {voiceState === 'listening' && (
                <span className="absolute inset-0 animate-ping rounded-full bg-primary/30" />
              )}
              {voiceState === 'listening' ? <Square className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink">
                {voiceState === 'listening'
                  ? 'سامعك… اتكلم واقفل لما تخلص'
                  : voiceState === 'thinking'
                    ? 'حنكش بيفكر…'
                    : voiceState === 'speaking'
                      ? 'حنكش بيرد…'
                      : 'دوس المايك واتكلم'}
              </p>
              {voiceNote ? (
                <p className="mt-0.5 text-[11px] leading-relaxed text-amber-600 dark:text-amber-400">{voiceNote}</p>
              ) : (
                <p className="mt-0.5 text-[11px] text-muted-foreground">كلامك بيتبعت لوحده، والرد بيتقرا بصوت عالي.</p>
              )}
            </div>

            <button
              onClick={stopVoice}
              className="shrink-0 rounded-xl border border-border px-3 py-2 text-[11px] font-bold text-muted-foreground hover:text-ink cursor-pointer"
            >
              اقفل واكتب
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className={`${voiceMode ? 'hidden' : 'flex'} shrink-0 items-center gap-2 border-t border-border/60 bg-card p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:p-4`}>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/*,.pdf,.doc,.docx,.txt,.ppt,.pptx"
            className="hidden"
            onChange={(e) => pickFiles(e.target.files)}
          />
          <button
            onClick={() => fileRef.current?.click()}
            aria-label="ارفع صورة أو ملف"
            title="ارفع صورة أو ملف"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border bg-background text-muted-foreground hover:text-primary cursor-pointer"
          >
            <Paperclip className="h-5 w-5" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            maxLength={4000}
            enterKeyHint="send"
            placeholder="اكتب سؤالك هنا..."
            aria-label="اكتب سؤالك"
            className="h-11 min-w-0 flex-1 rounded-2xl border border-border bg-background px-4 text-base text-foreground shadow-inner transition-all focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          {sttAvailable && (
            <button
              onClick={startVoiceMode}
              disabled={isLoading}
              aria-label="اتكلم مع حنكش بالصوت"
              title="اتكلم مع حنكش بالصوت"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary transition-colors hover:bg-primary/20 disabled:opacity-50 cursor-pointer"
            >
              <Mic className="h-5 w-5" />
            </button>
          )}
          <button
            onClick={() => handleSend()}
            disabled={isLoading || (!input.trim() && pending.length === 0)}
            aria-label="إرسال"
            className="flex h-11 min-w-[44px] shrink-0 items-center gap-1.5 rounded-2xl bg-primary px-3 font-bold text-primary-foreground transition-all hover:opacity-90 disabled:opacity-50 sm:px-5 cursor-pointer"
          >
            <span className="hidden sm:inline">إرسال</span>
            <Send className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
