import { ReactNode, createElement, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';

/** Keys of lists that have already played their entrance this session. */
const played = new Set<string>();

interface StaggerProps {
  /** stable name for this list inside the page */
  name: string;
  as?: 'div' | 'ul' | 'ol' | 'section';
  className?: string;
  children: ReactNode;
}

/**
 * Lists arrive once.
 *
 * The first time a page is opened its items rise in a short stagger (40ms
 * apart, capped at six items so a long list never ripples for a second).
 * Coming back to the same page they are simply there — a back navigation
 * must not replay the whole page.
 */
export function Stagger({ name, as = 'div', className, children }: StaggerProps) {
  const { pathname } = useLocation();
  const key = `${pathname}::${name}`;
  const [first] = useState(() => !played.has(key));

  useEffect(() => {
    played.add(key);
  }, [key]);

  return createElement(as, { className: cn(className, first && 'stagger') }, children);
}
