'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { Classification } from '@/types/policy-decode';
import { ClassificationBadge } from '@/components/ClassificationBadge';

const ChapterScene3D = dynamic(() => import('@/components/ChapterScene3D'), {
  ssr: false,
  loading: () => <div className="h-full min-h-[220px] w-full animate-pulse rounded-[var(--r-lg)] bg-[var(--clay)]" />,
});

const GLYPH_PATH: Record<Classification, string> = {
  covered: 'M28 44l10 11 22-24',
  excluded: 'M32 32l24 24M56 32L32 56',
  conditional: 'M44 28v18l12 8',
  neutral: 'M44 34v14M44 27v3',
};

const TONE: Record<Classification, { fg: string; bg: string; edge: string }> = {
  covered: { fg: 'var(--covered)', bg: 'var(--covered-bg)', edge: 'var(--covered-edge)' },
  excluded: { fg: 'var(--excluded)', bg: 'var(--excluded-bg)', edge: 'var(--excluded-edge)' },
  conditional: {
    fg: 'var(--conditional)',
    bg: 'var(--conditional-bg)',
    edge: 'var(--conditional-edge)',
  },
  neutral: { fg: 'var(--neutral)', bg: 'var(--neutral-bg)', edge: 'var(--neutral-edge)' },
};

/**
 * The chapter artifact.
 *
 * Desktop + capable device: a lazily-mounted WebGL scene, gated on the panel
 * actually being in view AND the browser being idle, so it can never compete
 * with the LCP or with an interaction.
 *
 * Everything else — mobile, save-data, low memory, no WebGL, reduced motion —
 * gets this designed SVG medallion instead of a broken canvas. It carries the
 * same information, so 3D is never the only carrier of meaning.
 */
export function ChapterIllustration({
  use3d,
  classification,
  chapterTitle,
  progress,
}: {
  use3d: boolean;
  classification: Classification;
  chapterTitle: string;
  progress: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!use3d) return;
    const el = hostRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '240px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [use3d]);

  const tone = TONE[classification];
  const circumference = 2 * Math.PI * 38;
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <div
      ref={hostRef}
      className="relative overflow-hidden rounded-[var(--r-lg)] bg-[var(--clay)] shadow-[var(--specular),var(--thickness),var(--rim)]"
    >
      {use3d && inView && !failed ? (
        <div className="h-[220px] lg:h-[268px]">
          <ChapterScene3D
            classification={classification}
            progress={clamped}
            onFail={() => setFailed(true)}
          />
        </div>
      ) : (
        <div className="flex h-[220px] flex-col items-center justify-center gap-2 px-4 lg:h-[268px]">
          <svg viewBox="0 0 96 96" className="size-28" role="presentation" aria-hidden="true">
            <circle
              cx="48"
              cy="48"
              r="38"
              fill="none"
              stroke="var(--hairline-strong)"
              strokeWidth="4"
            />
            <circle
              cx="48"
              cy="48"
              r="38"
              fill="none"
              stroke={tone.fg}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - clamped / 100)}
              transform="rotate(-90 48 48)"
              opacity="0.85"
            />
            <circle cx="48" cy="48" r="30" fill={tone.bg} stroke={tone.edge} strokeWidth="1.5" />
            <path
              d={GLYPH_PATH[classification]}
              fill="none"
              stroke={tone.fg}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="max-w-[22ch] text-center text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-mute">
            {chapterTitle}
          </p>
        </div>
      )}

      <div className="absolute left-3 top-3">
        <ClassificationBadge classification={classification} />
      </div>
    </div>
  );
}
