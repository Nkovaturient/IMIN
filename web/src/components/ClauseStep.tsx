'use client';

import type { GroundedField } from '@/types/policy-decode';
import { ClassificationBadge } from '@/components/ClassificationBadge';
import { Surface } from '@/components/ui/Surface';

interface ClauseStepProps {
  clause: GroundedField;
  chapterTitle: string;
  stepIndex: number;
  stepTotal: number;
  direction: 'forward' | 'back';
}

/**
 * One clause, two halves: what it means in plain language, and the words it
 * came from. The citation is not a footnote here — it is half the screen,
 * because "trust me" is exactly what this product refuses to ask for.
 */
export function ClauseStep({
  clause,
  chapterTitle,
  stepIndex,
  stepTotal,
  direction,
}: ClauseStepProps) {
  return (
    <div
      className={
        direction === 'forward' ? 'grid gap-4 enter-forward' : 'grid gap-4 enter-back'
      }
    >
      <Surface variant="paper" padding="lg">
        <div className="flex flex-wrap items-center gap-2">
          <ClassificationBadge classification={clause.classification} />
          <span className="label">
            {chapterTitle} · {stepIndex + 1}/{stepTotal}
          </span>
        </div>

        <h2 className="mt-3 text-xl leading-snug text-ink">{clause.value ?? 'Not specified'}</h2>

        <p className="measure mt-3 text-base leading-relaxed text-ink-soft">{clause.decode}</p>

        {clause.unknown ? (
          <p className="mt-4 rounded-[var(--r-md)] bg-[var(--neutral-bg)] px-3 py-2 text-xs text-[var(--neutral-ink)] shadow-[var(--press)]">
            This field is marked unknown in the source document. IMIN leaves it unknown rather than
            inventing a value.
          </p>
        ) : null}
      </Surface>

      <Surface variant="recessed" padding="lg">
        <div className="flex items-baseline justify-between gap-3">
          <p className="label">As written in the document</p>
          {clause.citation ? (
            <span className="tnum text-[11px] font-semibold text-ink-mute">
              p. {clause.citation.page}
            </span>
          ) : null}
        </div>

        {clause.citation ? (
          <>
            <p className="mt-2 text-xs font-semibold text-brand-deep">{clause.citation.span}</p>
            <blockquote className="mt-3 border-l-2 border-[var(--brand)] pl-4 font-display text-[15px] leading-relaxed text-ink">
              {clause.citation.excerpt}
            </blockquote>
          </>
        ) : (
          <p className="mt-3 text-sm text-ink-mute">No citation available for this field.</p>
        )}
      </Surface>
    </div>
  );
}
