import type { Classification } from '@/types/policy-decode';
import { CLASSIFICATION_LABELS } from '@/types/policy-decode';
import { cn } from '@/lib/utils';

const TONE: Record<Classification, string> = {
  covered:
    'bg-[var(--covered-bg)] text-[var(--covered-ink)] border-[var(--covered-edge)]',
  excluded:
    'bg-[var(--excluded-bg)] text-[var(--excluded-ink)] border-[var(--excluded-edge)]',
  conditional:
    'bg-[var(--conditional-bg)] text-[var(--conditional-ink)] border-[var(--conditional-edge)]',
  neutral: 'bg-[var(--neutral-bg)] text-[var(--neutral-ink)] border-[var(--neutral-edge)]',
};

const MARK: Record<Classification, string> = {
  covered: 'M3 6.2l2.1 2.2L8.6 4',
  excluded: 'M4 4l4 4M8 4l-4 4',
  conditional: 'M6 3.6V6.4l1.8 1.1',
  neutral: 'M6 5.2v3.2M6 3.4v.9',
};

/**
 * Classification is never carried by colour alone — every badge pairs the tone
 * with a glyph and a word, so it survives greyscale, colour blindness and the
 * 3D scene failing to load.
 */
export function ClassificationBadge({
  classification,
  className,
}: {
  classification: Classification;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[var(--r-full)] border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
        TONE[classification],
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none">
        <circle
          cx="6"
          cy="6"
          r="5.2"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.1"
        />
        <path
          d={MARK[classification]}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {CLASSIFICATION_LABELS[classification]}
    </span>
  );
}
