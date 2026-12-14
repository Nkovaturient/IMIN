'use client';

import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { prefersReducedMotion } from '@/lib/motion-prefs';

/**
 * A machined ruler rather than a progress bar: the track is a recessed metal
 * channel and the fill is a brass inlay that advances with a 480ms easing.
 * Ticks are engraved, so the thing reads as a physical instrument.
 */
export function ProgressRuler({
  progress,
  ticks = 0,
}: {
  progress: number;
  ticks?: number;
}) {
  const fillRef = useRef<HTMLDivElement>(null);
  const shown = useRef(0);

  useEffect(() => {
    const el = fillRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(100, progress));

    if (prefersReducedMotion()) {
      el.style.width = `${clamped}%`;
      shown.current = clamped;
      return;
    }

    animate(el, {
      width: `${clamped}%`,
      duration: 480,
      ease: 'out(3)',
    });
    shown.current = clamped;
  }, [progress]);

  return (
    <div className="select-none">
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="label">Progress</span>
        <span className="tnum text-[11px] font-semibold text-ink-soft">
          {Math.round(progress)}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Walkthrough progress"
        className="relative h-2.5 overflow-hidden rounded-[var(--r-full)] bg-paper-deep shadow-[var(--press),var(--rim)]"
      >
        {/* engraved ticks */}
        {ticks > 0 ? (
          <div aria-hidden="true" className="absolute inset-0 flex justify-between px-1">
            {Array.from({ length: Math.min(ticks, 40) }, (_, i) => (
              <span key={i} className="h-full w-px bg-[var(--hairline-strong)] opacity-60" />
            ))}
          </div>
        ) : null}

        <div
          ref={fillRef}
          className="relative h-full rounded-[var(--r-full)] bg-brand"
          style={{
            width: `${shown.current}%`,
            backgroundImage:
              'linear-gradient(180deg, var(--sheen-hi), transparent 55%)',
            boxShadow: 'var(--thickness)',
          }}
        />
      </div>
    </div>
  );
}
