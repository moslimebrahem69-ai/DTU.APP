import React from 'react';

// Small, safe markdown renderer for chat bubbles. Builds React elements only (no raw HTML).
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\s][^*\n]*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyPrefix}-${i++}`;
    if (tok.startsWith('**') || tok.startsWith('__')) {
      out.push(<strong key={key} className="font-bold">{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith('`')) {
      out.push(<code key={key} dir="ltr" className="rounded bg-black/10 dark:bg-white/10 px-1 py-0.5 font-mono text-[0.85em]">{tok.slice(1, -1)}</code>);
    } else {
      out.push(<em key={key}>{tok.slice(1, -1)}</em>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function ChatMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={k++} dir="ltr" className="my-2 overflow-x-auto rounded-xl bg-black/10 dark:bg-white/10 p-3 text-left font-mono text-xs leading-relaxed">{code.join('\n')}</pre>
      );
    } else if (/^\s*([-*•])\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*•])\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*•])\s+/, ''));
      blocks.push(
        <ul key={k++} className="my-1.5 list-disc space-y-1 pr-5">
          {items.map((it, j) => <li key={j}>{renderInline(it, `u${k}-${j}`)}</li>)}
        </ul>
      );
    } else if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''));
      blocks.push(
        <ol key={k++} className="my-1.5 list-decimal space-y-1 pr-5">
          {items.map((it, j) => <li key={j}>{renderInline(it, `o${k}-${j}`)}</li>)}
        </ol>
      );
    } else if (/^#{1,6}\s+/.test(line)) {
      blocks.push(<p key={k++} className="mt-2 mb-1 font-bold">{renderInline(line.replace(/^#{1,6}\s+/, ''), `h${k}`)}</p>);
      i++;
    } else if (line.trim() === '') {
      i++;
    } else {
      const para: string[] = [];
      while (
        i < lines.length && lines[i].trim() !== '' && !lines[i].trim().startsWith('```') &&
        !/^\s*([-*•])\s+/.test(lines[i]) && !/^\s*\d+[.)]\s+/.test(lines[i]) && !/^#{1,6}\s+/.test(lines[i])
      ) para.push(lines[i++]);
      blocks.push(
        <p key={k++} className="my-1">
          {para.map((p, j) => <React.Fragment key={j}>{j > 0 && <br />}{renderInline(p, `p${k}-${j}`)}</React.Fragment>)}
        </p>
      );
    }
  }
  return <div className="break-words [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{blocks}</div>;
}
