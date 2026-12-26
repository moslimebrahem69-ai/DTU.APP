import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import raw from '../../data/vibePrompts.json';

type PromptItem = { id: string; part: string; title: string; use: string; body: string };
const data = raw as { parts: Record<string, string>; items: PromptItem[] };

const PART_NOTE: Record<string, string> = {
  A: 'قبل ما تبني: تحليل مرجع وكتابة بريف ستايل.',
  B: 'أول برومبت بناء، ونسخة قصيرة تقارن بيها الأدوات.',
  C: 'تحسين واحد في المرة، وكل برومبت بيقول إيه اللي ميتغيرش.',
  D: 'برومبتات بداية للتحديات الأربعة، عدّلها على بريفك.',
  E: 'لما المعاينة تبوظ أو تحتاج تختبر وتجهز البيتش.',
};

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
}

function PromptRow({ p }: { p: PromptItem }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await copyText(p.body);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="rounded-xl border border-hair bg-card">
      <div className="flex items-start gap-2 p-2.5">
        <button type="button" onClick={() => setOpen(!open)} className="tap-44 min-w-0 flex-1 text-start cursor-pointer">
          <span className="text-micro font-semibold text-brand">{p.id}</span>
          <span className="mt-0.5 block text-label font-bold text-ink">{p.title}</span>
          {p.use && <span className="mt-0.5 block text-micro text-muted-ink">{p.use}</span>}
        </button>
        <button
          type="button"
          onClick={copy}
          className="tap-44 flex h-8 shrink-0 items-center gap-1 rounded-lg bg-brand px-2 text-micro font-semibold text-brand-ink cursor-pointer"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? 'اتنسخ' : 'انسخ'}
        </button>
      </div>
      {open && (
        <pre
          dir="ltr"
          className="max-h-72 overflow-auto border-t border-hair bg-canvas px-2.5 py-2 text-start font-sans text-micro leading-relaxed whitespace-pre-wrap text-sub"
        >
          {p.body}
        </pre>
      )}
    </div>
  );
}

export function PromptLibrary() {
  const [part, setPart] = useState<string | null>('A');
  return (
    <div>
      <p className="mb-2.5 rounded-xl border border-hair bg-card p-2.5 text-label leading-relaxed text-muted-ink">
        البرومبتات إنجليزي زي ما بتتبعت للأداة، وكل اللي بين أقواس مربعة بتغيّره. ابعت برومبت واحد، شوف المعاينة، وبعدين
        اللي بعده. لو التغيير خرب حاجة، رجّع النسخة اللي قبلها.
      </p>
      <div className="space-y-2">
        {Object.keys(data.parts).map((k) => {
          const items = data.items.filter((i) => i.part === k);
          const open = part === k;
          return (
            <div key={k} className="overflow-hidden rounded-2xl border border-hair bg-card">
              <button
                type="button"
                onClick={() => setPart(open ? null : k)}
                className="tap-44 flex w-full items-center justify-between gap-2 px-3 py-2.5 text-start cursor-pointer"
              >
                <span className="min-w-0">
                  <span className="text-body-sm font-bold text-ink">
                    الجزء {k} · {data.parts[k]}
                  </span>
                  <span className="mt-0.5 block text-micro text-muted-ink">{PART_NOTE[k]}</span>
                </span>
                <span className="shrink-0 rounded-full border border-brand-hair bg-brand-tint px-2 py-0.5 text-micro font-semibold text-brand">
                  {items.length}
                </span>
              </button>
              {open && (
                <div className="space-y-1.5 border-t border-hair p-1.5">
                  {items.map((p) => (
                    <PromptRow key={p.id} p={p} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
