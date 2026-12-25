import React from 'react';
import { Skeleton } from './Skeleton';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Kept for the few places that still import it, but it no longer spins: a
 * loading state is shown as the shape of what is coming, from the same
 * skeleton the pages use. Movement on a loading screen tells you nothing
 * except that something is late.
 */
export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const height = { sm: 'h-4', md: 'h-6', lg: 'h-8' }[size];

  return (
    <div className={`space-y-2 ${className ?? ''}`} role="status" aria-label="جاري التحميل">
      <Skeleton className={`${height} w-2/3`} />
      <Skeleton className={`${height} w-1/2`} />
    </div>
  );
}
