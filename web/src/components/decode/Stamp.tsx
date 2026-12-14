'use client';

import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { prefersReducedMotion } from '@/lib/motion-prefs';
import { cn } from '@/lib/utils';

export type StampTone = 'covered' | 'excluded' | 'conditional' | 'neutral';

const TONE: Record<StampTone, string> = {
  covered: 'text-[var(--covered-ink)] border-[var(--covered-ink)]',
  excluded: 'text-[var(--excluded-ink)] border-[var(--excluded-ink)]',
  conditional: 'text-[var(--conditional-ink)] border-[var(--conditional-ink)]',
  neutral: 'text-[var(--neutral-ink)] border-[var(--neutral-ink)]',
};

/**
 * The verdict lands as ink on paper: overshoot scale, a slight tilt, and a
 * half-transparent ink bleed. This is the one place anime.js earns its place —
 * a one-shot timeline, no React state, no loop.
 */
export function Stamp({
  label,
  tone,
  className,
}: {
  label: string;
  tone: StampTone;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const animation = animate(el, {
      scale: [1.45, 1],
      rotate: [-11, -6],
      opacity: [0, 1],
      duration: 560,
      ease: 'out(3)',
    });

    return () => {
      animation.pause();
    };
  }, [label]);

  return (
    <div
      ref={ref}
      className={cn(
        'inline-flex select-none items-center gap-1.5 rounded-[var(--r-sm)] border-2 border-dashed px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]',
        TONE[tone],
        className,
      )}
      style={{ transform: 'rotate(-6deg)' }}
    >
      {label}
    </div>
  );
}
