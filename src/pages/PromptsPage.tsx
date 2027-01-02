import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Check, Copy, Sparkles } from 'lucide-react';
import { copyText } from '../lib/clipboard';

type Field = { key: string; label: string; example: string; area?: boolean };

type Prompt = {
  id: string;
  title: string;
  what: string;
  intro: string;
  fields: Field[];
  rules: string[];
  output: string[];
};

const COMMON_TAIL = [
  'Language: always write the final answer in English, whatever language I used above. Translate my Arabic details naturally, never word for word.',
  'NEVER use em dashes or any long dash symbol anywhere in your answer. Use a period, a comma, a colon or the word "and" instead. Scan your whole answer for long dashes before you reply.',
  'Use only the facts I gave you. Never invent numbers, awards, job titles or results. If something important is missing, ask me one short question before writing.',
  'Sound like a real student, not a press release. Simple, human, conversational English. No buzzwords, no corporate jargon.',
];

const PROMPTS: Prompt[] = [
  {
    id: 'caption',
    title: 'كابشن بوست',
    what: 'بوست عن مشروع أو تدريب أو إنجاز، بالهوك والوسوم والهاشتاجات.',
    intro: 'You are a LinkedIn writing coach for undergraduate students. Write a LinkedIn post caption based on the details I give you below.',
    fields: [
      { key: 'type', label: 'نوع البوست', example: 'تدريب صيفي / مشروع تخرج / كورس / إنجاز' },
      { key: 'what', label: 'اللي حصل', example: 'خلصت تدريب شهر في شركة مقاولات كبرى', area: true },
      { key: 'where', label: 'فين أو مع مين', example: 'شركة، جامعة، منظمة، أو مسابقة' },
      { key: 'results', label: 'أرقام أو نتائج', example: 'فريق 3 أفراد، 120 ساعة تدريب معتمدة، من أول 5 من 120 فريق' },
      { key: 'learned', label: 'اللي اتعلمته', example: 'توزيع الكهرباء في مشاريع سكنية وتجارية، واستخدمت AutoCAD و Dialux Evo', area: true },
      { key: 'why', label: 'ليه كان مهم ليك', example: 'اختياري: موقف صعب أو لحظة غيّرت نظرتك', area: true },
      { key: 'tags', label: 'الناس اللي هتذكرها', example: 'أحمد حسن، د. منى علي، شركة النيل (اكتب الأسماء بالحروف الإنجليزية)', area: true },
      { key: 'tone', label: 'النبرة', example: 'مهني ومتواضع / متحمس / تأملي' },
    ],
    rules: [
      'The hook is the first line. It must stop the scroll: curiosity, tension, a surprising detail, a small moment, a bold truth or a result. Under 12 words, one emoji at most.',
      'Never open with: "I\'m excited to announce", "I\'m thrilled to share", "I\'m humbled to", "Big news!", "Proud to announce", "Happy to share", "Just completed", "Grateful for the opportunity", "Another milestone", "In today\'s fast-paced world", or a fake-humble brag.',
      'Body length: 100 to 200 words, hashtags not counted.',
      'Structure: hook, then the short story of what I did and the challenge or turning point, then what I learned specifically, then a genuine thank-you that includes the people I tagged.',
      'Tag everyone I listed with "@" before each name, placed naturally. Do not tag anyone I did not list and do not invent names.',
      'Short paragraphs, plenty of white space. 7 to 12 emojis in total, placed with purpose, not after every sentence.',
    ],
    output: ['The final caption', '3 to 5 relevant hashtags', 'Two alternative hooks I can swap in', 'The word count of the caption'],
  },
  {
    id: 'about',
    title: 'قسم About',
    what: 'تعريف بيك على لينكدإن: مين انت، وبتؤمن بإيه، وإيه اللي بيدفعك.',
    intro: 'You are a LinkedIn writing coach for undergraduate students. Write a LinkedIn "About" section based on the details I give you below. It must sound like a real person with real feelings wrote it, not an AI.',
    fields: [
      { key: 'who', label: 'مين انت', example: 'طالب هندسة كهرباء قسم قوى، سنة رابعة، جامعة القاهرة' },
      { key: 'belief', label: 'بتؤمن بإيه في مجالك', example: 'المهندس الكويس مش اللي بيعمل تصميم على الورق بس، لكن اللي يعرف يعدّله لما الواقع يتغير' },
      { key: 'direction', label: 'ناوي تشتغل في إيه', example: 'تصميم الكهرباء للمشاريع السكنية والتجارية' },
      { key: 'proof', label: 'إثباتك: تدريب، مشاريع، كورسات', example: 'تدريب شهر، مشروع تخرج، 120 ساعة معتمدة', area: true },
      { key: 'skills', label: 'مهاراتك وأدواتك', example: 'AutoCAD, Dialux Evo, تصميم الإضاءة, لوحات التوزيع' },
      { key: 'moment', label: 'موقف أو قصة شكّلتك', example: 'لحظة في التدريب فهمت فيها الفرق بين النظري والشغل على الأرض', area: true },
      { key: 'drive', label: 'اللي بيدفعك (إحساس حقيقي مش شعار)', example: 'بحب اللحظة اللي الحاجة اللي رسمتها تبقى نور فعلي جوه مبنى', area: true },
      { key: 'next', label: 'بتدور على إيه', example: 'تدريب تاني أو وظيفة junior في تصميم الكهرباء' },
      { key: 'tone', label: 'النبرة', example: 'مهني ومتواضع، بصوت دافئ' },
    ],
    rules: [
      'The first sentence must tell the reader who I am and what I stand for, in one confident, human sentence, under 200 characters.',
      'The belief must come from MY belief and MY story above. Never invent one. Find your own sentence structure for my details and do not force a formula or a "not X, but Y" contrast unless it truly fits.',
      'Never open with: "Passionate about", "Results-driven", "Motivated student seeking", "Dynamic", "Highly motivated", "Hard-working and dedicated", "Self-starter", "In today\'s fast-paced world".',
      'First person, as if talking to one person across a table. Use contractions, mix short and long sentences, include ONE honest human moment: a doubt, a mistake, a surprise or a feeling.',
      'Length: 100 to 160 words.',
      'Structure: the hook, the story that proves the belief, my proof written naturally and not as a list, what drives me in one honest sentence, what I want next.',
      'Work my skills and tools into sentences so the section stays searchable.',
      'Avoid the words: delve, leverage, tapestry, testament, thrive, spearhead, cutting-edge, synergy, navigate. No "it\'s not just X, it\'s Y" outside the hook, no lists of three adjectives, no big inspirational quote at the end. "Journey" at most once.',
    ],
    output: ['The final About section', 'Two alternative hooks, each with a different structure and a different belief taken from my details', '5 to 8 keywords or skills to add to my Skills section', 'The word count and character count', 'A quick human check: any sentence that still sounds robotic, with a more natural version'],
  },
  {
    id: 'experience',
    title: 'نقاط الخبرة',
    what: 'نقط الخبرة (bullet points) لوظيفة واحدة، بأفعال قوية وأرقام حقيقية.',
    intro: 'You are a LinkedIn writing coach for undergraduate students. Write the Experience section bullet points for one role, based on the details I give you below. They must sound like a real student who did the work, not an AI and not a job description.',
    fields: [
      { key: 'role', label: 'الوظيفة والشركة والمدة', example: 'Electrical Design Intern، شركة مقاولات، شهر واحد' },
      { key: 'did', label: 'اللي عملته فعلاً', example: 'توزيع كهرباء، رسومات AutoCAD، محاكاة إضاءة Dialux Evo، تعديل التصميم مع ظروف الموقع', area: true },
      { key: 'numbers', label: 'أرقام أو حجم الشغل', example: '120 ساعة معتمدة، مشاريع سكنية وتجارية، شهر' },
      { key: 'tools', label: 'أدوات ومهارات', example: 'AutoCAD, Dialux Evo, تصميم الإضاءة, توزيع الكهرباء' },
      { key: 'changed', label: 'إيه اللي اتغير أو اتعلمته', example: 'فهمت الفرق بين التصميم النظري والتنفيذ، وبقيت أتعامل مع متغيرات الموقع', area: true },
      { key: 'target', label: 'الوظيفة اللي بتقدم لها', example: 'Junior Electrical Design Engineer' },
      { key: 'tone', label: 'النبرة', example: 'مهني ومتواضع / مباشر' },
    ],
    rules: [
      'Maximum 3 bullets. Choose the 3 strongest tasks for the job I am applying for and drop the rest. Fewer is fine if one or two are enough.',
      'Every bullet must be 23 words or fewer. Count the words before replying.',
      'Every bullet starts with a strong past-tense action verb (Designed, Drafted, Simulated, Calculated, Coordinated). Use a different verb for each bullet and never repeat a verb.',
      'Never start with: "Responsible for", "Worked on", "Helped with", "Assisted in", "Participated in", "Tasked with", "Duties included".',
      'Use the numbers and scale I gave you whenever possible. Never invent numbers, percentages, budgets or results. If I gave no number, use real scale or context such as the project type or the tool.',
      'Mention a tool or skill by name in at least two bullets so the section is searchable.',
      'Say what I did, with what, and why it mattered when the word limit allows. Be specific, never "improved efficiency" or "gained valuable experience".',
      'Do not repeat the company name or job title inside the bullets, because they already appear above the section.',
      'End each bullet with a period or with no punctuation, consistently.',
      'Avoid: leverage, spearhead, utilize, synergy, cutting-edge, robust, seamless, dynamic, navigate. No stacking three adjectives, no repeating the same sentence shape, no vague endings like "driving success".',
    ],
    output: ['The final bullets, maximum 3, each with its word count in brackets', 'One alternative version of the strongest bullet with a different action verb', 'The action verb used in each bullet', 'One missing number or detail that would make the bullets stronger, or "None"', 'A quick human check: any bullet that still sounds robotic, with a more natural version'],
  },
];

function assemble(p: Prompt, values: Record<string, string>) {
  const lines: string[] = [p.intro, '', '## MY DETAILS'];
  p.fields.forEach((f) => {
    const v = (values[f.key] || '').trim();
    lines.push(`**${f.label}:** ${v || '(not provided)'}`);
  });
  lines.push('', '## WRITING RULES');
  p.rules.forEach((r, i) => lines.push(`${i + 1}. ${r}`));
  COMMON_TAIL.forEach((r, i) => lines.push(`${p.rules.length + i + 1}. ${r}`));
  lines.push('', '## OUTPUT FORMAT');
  p.output.forEach((o, i) => lines.push(`${i + 1}. ${o}`));
  return lines.join('\n');
}

function PromptCard({ prompt }: { prompt: Prompt }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copyState, setCopyState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const text = useMemo(() => assemble(prompt, values), [prompt, values]);
  const filled = prompt.fields.filter((f) => (values[f.key] || '').trim()).length;

  const copy = async () => {
    const ok = await copyText(text);
    setCopyState(ok ? 'ok' : 'fail');
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState('idle'), ok ? 2000 : 3200);
  };

  return (
    <article className="rounded-2xl border border-hair bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-body font-bold text-ink">{prompt.title}</h3>
          <p className="mt-0.5 text-label text-muted-ink">{prompt.what}</p>
        </div>
        <span className="shrink-0 rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-micro font-semibold text-brand">
          {filled.toLocaleString('ar-EG')} / {prompt.fields.length.toLocaleString('ar-EG')}
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {prompt.fields.map((f) => (
          <label key={f.key} className={`block ${f.area ? 'sm:col-span-2' : ''}`}>
            <span className="mb-1 block text-micro font-semibold text-ink">{f.label}</span>
            {f.area ? (
              <textarea
                value={values[f.key] || ''}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                placeholder={f.example}
                rows={2}
                className="w-full rounded-lg border border-hair bg-canvas px-2 py-1.5 text-label text-ink placeholder:text-muted-ink/70 focus:border-brand/50 focus:outline-none"
              />
            ) : (
              <input
                value={values[f.key] || ''}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                placeholder={f.example}
                className="w-full rounded-lg border border-hair bg-canvas px-2 py-1.5 text-label text-ink placeholder:text-muted-ink/70 focus:border-brand/50 focus:outline-none"
              />
            )}
          </label>
        ))}
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={copy}
          aria-live="polite"
          className={`tap-44 flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-body-sm font-semibold transition-colors cursor-pointer ${
            copyState === 'ok'
              ? 'bg-emerald-600 text-white'
              : copyState === 'fail'
                ? 'bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/40 dark:text-amber-300'
                : 'bg-brand text-brand-ink'
          }`}
        >
          {copyState === 'ok' ? (
            <Check className="h-3.5 w-3.5" />
          ) : copyState === 'fail' ? (
            <AlertCircle className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copyState === 'ok' ? 'تم النسخ' : copyState === 'fail' ? 'النسخ ماشتغلش، جرّب تاني' : 'انسخ البرومبت'}
        </button>
      </div>
      <p className="mt-1.5 text-micro text-muted-ink">
        البرومبت بيتجمع باللي كتبته + قواعد الكتابة، والصقه في أي أداة AI.
      </p>
    </article>
  );
}

export function PromptsPage() {
  const { t } = useTranslation();
  return (
    <div className="pb-10">
      <header className="mb-3">
        <h1 className="text-head font-bold text-ink">{t('prompts')}</h1>
        <p className="mt-0.5 text-label text-muted-ink">
          اكتب تفاصيلك في الخانات، وانسخ البرومبت، وهات بوست أو About أو نقاط خبرة بلينكدإن جاهزين.
        </p>
      </header>
      <div className="mb-3 flex items-start gap-2 rounded-2xl border border-hair bg-card p-3 text-label text-muted-ink">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
        <span>
          القواعد اللي بتخلي الناتج مكتوب بإيد طالب مش روبوت محفوظة جوه كل برومبت: ممنوع الشرطة الطويلة، وممنوع الكلمات
          المستهلكة، وحد للكلمات، وأفعال قوية، ومن غير أرقام مختلقة.
        </span>
      </div>
      <div className="space-y-3">
        {PROMPTS.map((p) => (
          <PromptCard key={p.id} prompt={p} />
        ))}
      </div>
    </div>
  );
}
