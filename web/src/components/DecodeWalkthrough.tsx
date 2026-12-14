'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PolicyDecode } from '@/types/policy-decode';
import { ClauseStep } from '@/components/ClauseStep';
import { ChapterIllustration } from '@/components/ChapterIllustration';
import { WeighingPanel } from '@/components/WeighingPanel';
import { DocMathPanel } from '@/components/DocMathPanel';
import { ClaimSimulator } from '@/components/ClaimSimulator';
import { DecodeHeader } from '@/components/decode/DecodeHeader';
import { ProgressRuler } from '@/components/decode/ProgressRuler';
import { Button, buttonStyles } from '@/components/ui/Button';
import { useForce2d, useRenderMode } from '@/hooks/useRenderMode';
import { cn } from '@/lib/utils';

type Stage = 'read' | 'weigh' | 'simulate';

const STAGES: { id: Stage; label: string }[] = [
  { id: 'read', label: 'Read' },
  { id: 'weigh', label: 'Weigh' },
  { id: 'simulate', label: 'What if' },
];

interface DecodeWalkthroughProps {
  decode: PolicyDecode;
  source?: 'catalog' | 'upload';
}

export function DecodeWalkthrough({ decode, source = 'catalog' }: DecodeWalkthroughProps) {
  const renderMode = useRenderMode();
  const [force2d, setForce2d] = useForce2d();
  const use3d = renderMode.use3d && !force2d;

  const [stage, setStage] = useState<Stage>('read');
  const [chapterIndex, setChapterIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');

  const chapter = decode.chapters[chapterIndex];
  const clauseKey = chapter?.clause_keys[stepIndex];
  const clause = clauseKey ? decode.clauses[clauseKey] : undefined;

  const totalSteps = useMemo(
    () => decode.chapters.reduce((sum, ch) => sum + ch.clause_keys.length, 0),
    [decode.chapters],
  );

  const currentAbsoluteStep = useMemo(() => {
    let count = 0;
    for (let i = 0; i < chapterIndex; i++) count += decode.chapters[i].clause_keys.length;
    return count + stepIndex + 1;
  }, [chapterIndex, decode.chapters, stepIndex]);

  const atStart = chapterIndex === 0 && stepIndex === 0;
  const atEnd =
    chapterIndex === decode.chapters.length - 1 &&
    stepIndex === (chapter?.clause_keys.length ?? 1) - 1;

  const goNext = useCallback(() => {
    if (!chapter) return;
    setDirection('forward');
    if (stepIndex < chapter.clause_keys.length - 1) {
      setStepIndex(stepIndex + 1);
      return;
    }
    if (chapterIndex < decode.chapters.length - 1) {
      setChapterIndex(chapterIndex + 1);
      setStepIndex(0);
      return;
    }
    setStage('weigh');
  }, [chapter, chapterIndex, decode.chapters.length, stepIndex]);

  const goPrev = useCallback(() => {
    setDirection('back');
    if (stage === 'simulate') {
      setStage('weigh');
      return;
    }
    if (stage === 'weigh') {
      setStage('read');
      return;
    }
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
      return;
    }
    if (chapterIndex > 0) {
      const prev = decode.chapters[chapterIndex - 1];
      setChapterIndex(chapterIndex - 1);
      setStepIndex(Math.max(prev.clause_keys.length - 1, 0));
    }
  }, [chapterIndex, decode.chapters, stage, stepIndex]);

  /* keyboard: the walkthrough is a document, so arrows should page through it */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  const progress = (currentAbsoluteStep / Math.max(totalSteps, 1)) * 100;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6">
      <DecodeHeader decode={decode} source={source} />

      {/* stage stepper */}
      <nav aria-label="Stages" className="mt-5">
        <ol className="flex flex-wrap gap-1.5">
          {STAGES.map((item, index) => {
            const activeIndex = STAGES.findIndex((s) => s.id === stage);
            const state = index === activeIndex ? 'current' : index < activeIndex ? 'done' : 'next';
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setStage(item.id);
                    setDirection(index < activeIndex ? 'back' : 'forward');
                  }}
                  aria-current={state === 'current' ? 'step' : undefined}
                  className={cn(
                    'h-11 rounded-[var(--r-full)] px-3 text-[11px] font-semibold uppercase tracking-[0.08em] transition-[background-color,box-shadow,color] duration-[var(--dur-fast)] sm:h-8',
                    state === 'current'
                      ? 'bg-brand text-ink-invert shadow-[var(--lift-1),var(--specular),var(--thickness)]'
                      : state === 'done'
                        ? 'bg-[var(--brand-tint)] text-brand-deep shadow-[var(--specular-soft),var(--thickness),var(--rim)]'
                        : 'bg-[var(--clay)] text-ink-mute shadow-[var(--specular-soft),var(--thickness),var(--rim)] hover:text-ink-soft',
                  )}
                >
                  <span className="tnum mr-1 opacity-70">{index + 1}</span>
                  {item.label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)] lg:gap-6">
        {/* ---------- left rail ---------- */}
        <div className="space-y-3 lg:sticky lg:top-4 lg:self-start">
          <ChapterIllustration
            use3d={use3d}
            classification={clause?.classification ?? 'neutral'}
            chapterTitle={chapter?.title ?? 'Overview'}
            progress={progress}
          />

          <ProgressRuler progress={progress} ticks={totalSteps} />

          <div className="hidden lg:block">
            <p className="label mb-2">Chapters</p>
            <ul className="space-y-1">
              {decode.chapters.map((ch, index) => (
                <li key={ch.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setDirection(index < chapterIndex ? 'back' : 'forward');
                      setChapterIndex(index);
                      setStepIndex(0);
                      setStage('read');
                    }}
                    aria-current={index === chapterIndex ? 'true' : undefined}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-[var(--r-sm)] px-2.5 py-1.5 text-left text-xs transition-colors duration-[var(--dur-fast)]',
                      index === chapterIndex
                        ? 'bg-[var(--brand-tint)] font-semibold text-brand-deep'
                        : 'text-ink-soft hover:bg-[var(--clay)] hover:text-ink',
                    )}
                  >
                    <span className="truncate">{ch.title}</span>
                    <span className="tnum shrink-0 text-[10px] opacity-60">
                      {ch.clause_keys.length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-ink-mute">
            <span className="tnum">
              Step {currentAbsoluteStep} of {totalSteps}
            </span>
            {renderMode.use3d ? (
              <button
                type="button"
                onClick={() => setForce2d((value) => !value)}
                className="rounded-[var(--r-sm)] px-2 py-1 font-semibold shadow-[var(--rim)] hover:text-ink"
              >
                {force2d ? 'Use 3D' : 'Use 2D'}
              </button>
            ) : (
              /* the full reason ("WebGL unavailable or blocked") is a diagnostic —
                 users get the plain fact, developers get the detail on hover */
              <span title={renderMode.reason} className="cursor-help">
                2D view
              </span>
            )}
          </div>
        </div>

        {/* ---------- right column ---------- */}
        <div className="space-y-4">
          <p aria-live="polite" className="sr-only">
            {stage === 'read'
              ? `Chapter ${chapterIndex + 1} of ${decode.chapters.length}: ${chapter?.title}. Step ${stepIndex + 1} of ${chapter?.clause_keys.length ?? 0}.`
              : stage === 'weigh'
                ? 'Weighing what the document gives, withholds and costs.'
                : 'Claim scenario simulator.'}
          </p>

          {stage === 'read' ? (
            clause && chapter ? (
              <div key={`${chapter.id}-${stepIndex}`}>
                <ClauseStep
                  clause={clause}
                  chapterTitle={chapter.title}
                  stepIndex={stepIndex}
                  stepTotal={chapter.clause_keys.length}
                  direction={direction}
                />
              </div>
            ) : (
              <p className="text-sm text-ink-mute">This plan has no walkthrough steps yet.</p>
            )
          ) : null}

          {stage === 'weigh' ? (
            <div key="weigh" className={direction === 'back' ? 'enter-back' : 'enter-forward'}>
              <WeighingPanel decode={decode} />
            </div>
          ) : null}

          {stage === 'simulate' ? (
            <div key="simulate" className={direction === 'back' ? 'enter-back' : 'enter-forward'}>
              <ClaimSimulator decode={decode} />
            </div>
          ) : null}

          {stage === 'weigh' ? (
            <div className="pt-2">
              <DocMathPanel decode={decode} />
            </div>
          ) : null}

          {/* stage navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-4">
            <Button variant="secondary" onClick={goPrev} disabled={atStart && stage === 'read'}>
              Previous
            </Button>

            {stage === 'read' ? (
              <Button onClick={goNext}>
                {atEnd ? 'Weigh it up' : 'Next'}
              </Button>
            ) : stage === 'weigh' ? (
              <Button onClick={() => setStage('simulate')}>Ask “what if?”</Button>
            ) : (
              <a href="/" className={buttonStyles({ variant: 'secondary' })}>
                Choose another plan
              </a>
            )}
          </div>

          <p className="text-[11px] text-ink-mute">
            Use <kbd className="rounded border border-[var(--hairline-strong)] px-1">←</kbd>{' '}
            <kbd className="rounded border border-[var(--hairline-strong)] px-1">→</kbd> to move
            between steps.
          </p>
        </div>
      </div>
    </div>
  );
}
