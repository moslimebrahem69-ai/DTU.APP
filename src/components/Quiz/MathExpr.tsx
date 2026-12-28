import type { ReactNode } from 'react';
import type { MathNode } from '../../data/quizzes/types';

/* ── المعادلات اللي أصلها صورة: بترسم هنا خط ونص ───────────────────────────
   الاختيارات الأربعة في سؤال الدايرة المنطقية كانت صور في الفورم، والشرطة
   اللي فوق المجموعة هي الفرق بين اختيار صح وغلط. عشان كده بتترسم بالشكل
   نفسه (شرطة فوق كل جزء وشرطة تانية فوق الكل) مش كنص مسطّح. */

function draw(node: MathNode, key: number): ReactNode {
  if (node.k === 't') {
    return (
      <span key={key} className="whitespace-pre">
        {node.s}
      </span>
    );
  }
  if (node.k === 'bar') {
    return (
      <span
        key={key}
        className="inline-block border-t-[1.5px] border-ink px-[2px] pt-[4px] leading-tight"
      >
        {draw(node.c, 0)}
      </span>
    );
  }
  return <span key={key}>{node.c.map((child, i) => draw(child, i))}</span>;
}

export function MathExpr({ node, label }: { node: MathNode; label: string }) {
  return (
    <span
      dir="ltr"
      role="img"
      aria-label={label}
      className="inline-flex items-baseline text-[15px] font-semibold leading-tight text-ink"
      style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
    >
      {draw(node, 0)}
    </span>
  );
}
