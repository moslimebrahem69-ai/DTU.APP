import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion';

interface CountUpProps {
  value: number;
  className?: string;
  /** how long the number takes to reach its value */
  duration?: number;
}

/**
 * A number that counts to its value instead of snapping.
 *
 * The exam countdown uses it: on arrival it counts up from zero, and when the
 * value changes it counts from the old number to the new one, so a day
 * dropping off reads as a day dropping off. Under prefers-reduced-motion it
 * shows the value straight away.
 */
export function CountUp({ value, className, duration = 640 }: CountUpProps) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));
  const current = useRef(prefersReducedMotion() ? value : 0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      current.current = value;
      setShown(value);
      return;
    }

    const from = current.current;
    const to = value;
    if (from === to) {
      setShown(to);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // decelerate, same family as --ease-out
      const next = Math.round(from + (to - from) * eased);
      current.current = next;
      setShown(next);
      if (progress < 1) raf = requestAnimationFrame(step);
      else current.current = to;
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <span className={className}>{shown}</span>;
}
