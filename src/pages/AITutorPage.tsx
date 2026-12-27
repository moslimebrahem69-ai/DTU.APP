import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bot, Sparkles, Send, User, Loader2, Code, BookOpen, Calendar, Cpu, Wrench, Trash2, Copy, Check 
} from 'lucide-react';
import { askDTUAssistant, type AiMode, type ChatMessage, type EngineeringSubject } from '../services/aiService';
import { ChatMarkdown } from '../components/Common/ChatMarkdown';
import { useTheme } from '../contexts/ThemeContext';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
  error?: boolean;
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
export function AITutorPage() {
  const { animationsEnabled } = useTheme();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      sender: 'ai',
      text: 'أهلاً بيك في حنكش\nاسألني أي حاجة: شرح هندسي، رياضة، برمجة، خطة مذاكرة، أو سؤال عن الجامعة والتطبيق. ولو سألتني معلومة رسمية مش عندي دليل عليها، هقولك مش متأكد وأوجهك للمصدر الصح.',
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [subject, setSubject] = useState<EngineeringSubject>('عام');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const last = messages[messages.length - 1];
    const node = last?.sender === 'ai' && messages.length > 1 ? el.querySelector<HTMLElement>(`[data-msg="${last.id}"]`) : null;
    // A long answer starts at its top so it can be read from the beginning; everything else sticks to the bottom.
    el.scrollTo({ top: node ? Math.max(0, node.offsetTop - 12) : el.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string, mode: AiMode = 'mechatronics') => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const currentTime = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      time: currentTime
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    const history: ChatMessage[] = messages.map((message) => ({
      role: message.sender === 'user' ? 'user' : 'assistant',
      content: message.text,
    }));
    const result = await askDTUAssistant(query, history, mode, subject);
    const replyText = result.text;

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      sender: 'ai',
      text: replyText,
      error: !result.ok,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, aiMessage]);
    setIsLoading(false);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-msg',
        sender: 'ai',
        text: 'تم إعادة ضبط المحادثة. كيف يمكنني مساعدتك في دراستك الآن؟',
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="max-w-5xl mx-auto px-0 sm:px-4 py-0 sm:py-4 space-y-3 sm:space-y-4" dir="rtl">
      {/* Header */}
      <motion.div
        initial={animationsEnabled ? { y: 15, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center justify-between gap-3 bg-card border border-border/80 p-3 sm:p-4 rounded-2xl sm:rounded-2xl sm:shadow-sm"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative shrink-0 p-2.5 rounded-2xl bg-primary/10 text-primary">
            <Bot className="h-7 w-7" />
            <Sparkles className="h-3 w-3 text-amber-500 absolute top-1 right-1 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
          <div>
            <h1 className="whitespace-nowrap text-lg sm:text-xl font-black text-foreground">
              حنكش
            </h1>
            <p className="hidden sm:block text-xs text-muted-foreground">
              مساعد طلاب DTU: أي سؤال، أي مادة
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select value={subject} onChange={(event) => setSubject(event.target.value as EngineeringSubject)} aria-label="اختار المادة" className="min-h-[44px] max-w-[8rem] sm:max-w-none rounded-xl border border-border bg-background px-2 py-2 text-sm text-foreground"><option value="عام">اختار المادة</option>{SUBJECTS.slice(1).map((item) => <option key={item} value={item}>{item}</option>)}</select>
          {messages.length > 1 && <button onClick={handleClearChat} className="flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-muted/50 px-3 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer" title="مسح المحادثة"><Trash2 className="h-4 w-4" /><span className="hidden sm:inline">مسح المحادثة</span></button>}
        </div>
      </motion.div>

      {/* Main Chat Workspace */}
      <motion.div
        initial={animationsEnabled ? { y: 20, opacity: 0 } : {}}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border/80 rounded-2xl sm:rounded-3xl sm:shadow-2xl flex flex-col min-h-[280px] max-h-[calc(100dvh-15.5rem)] sm:max-h-[70vh] overflow-hidden"
      >
        {/* Messages Scroll Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              data-msg={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                  msg.sender === 'user' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-primary/15 text-primary border border-primary/30'
                }`}
              >
                {msg.sender === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`group relative max-w-[85%] sm:max-w-[75%] px-3.5 py-3 sm:p-4 rounded-3xl space-y-1 text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tl-none font-medium whitespace-pre-wrap'
                    : msg.error ? 'bg-destructive/10 text-destructive dark:bg-red-500/15 dark:text-red-300 border border-destructive/30 dark:border-red-400/40 rounded-tr-none' : 'bg-muted/60 text-foreground border border-border/60 rounded-tr-none'
                }`}
              >
                {msg.sender === 'ai' ? <ChatMarkdown text={msg.text} /> : <div>{msg.text}</div>}

                <div className="flex items-center justify-between gap-4 pt-1 text-[10px] opacity-70">
                  <span className="font-mono">{msg.time}</span>
                  {msg.sender === 'ai' && (
                    <button
                      onClick={() => handleCopyText(msg.text, msg.id)}
                      className="hover:text-primary transition-colors cursor-pointer flex min-h-[32px] items-center gap-1 px-1"
                      title="نسخ النص"
                    >
                      {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedId === msg.id ? 'تم النسخ' : 'نسخ'}</span>
                    </button>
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
          <div
            className="shrink-0 bg-muted/20 border-t border-border/40 overflow-x-auto no-scrollbar px-3"
            style={{
              maskImage: 'linear-gradient(to left, transparent 0, #000 18px, #000 calc(100% - 18px), transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to left, transparent 0, #000 18px, #000 calc(100% - 18px), transparent 100%)',
            }}
          >
            <div className="flex gap-2 py-2.5">
              {TEMPLATE_PROMPTS.map((tp, i) => {
                const Icon = tp.icon;
                return (
                  <button
                    key={i}
                    onClick={() => handleSend(tp.prompt, tp.mode)}
                    className="flex min-h-[44px] items-center gap-2 px-3 py-2 rounded-2xl bg-background border border-border/60 hover:border-primary text-right text-sm transition-all shrink-0 cursor-pointer hover:shadow-md whitespace-nowrap"
                  >
                    <div className="p-1.5 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-bold text-foreground">{tp.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <div className="shrink-0 p-2.5 sm:p-4 pb-[max(0.625rem,env(safe-area-inset-bottom))] bg-card border-t border-border/60 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            maxLength={4000}
            enterKeyHint="send"
            placeholder="اكتب سؤالك هنا..."
            aria-label="اكتب سؤالك"
            className="min-w-0 flex-1 h-11 bg-background border border-border rounded-2xl px-4 text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all shadow-inner"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            aria-label="إرسال"
            className="h-11 min-w-[44px] px-3 sm:px-5 rounded-2xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <span className="hidden sm:inline">إرسال</span>
            <Send className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
