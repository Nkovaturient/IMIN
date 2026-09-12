'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { PolicyDecode } from '@/types/policy-decode';
import { POLICY_TYPE_LABELS } from '@/types/policy-decode';
import { ClauseStep } from '@/components/ClauseStep';
import { ChapterIllustration } from '@/components/ChapterIllustration';
import { WeighingPanel } from '@/components/WeighingPanel';
import { DocMathPanel } from '@/components/DocMathPanel';
import { ClaimSimulator } from '@/components/ClaimSimulator';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
import { useForce2d, useRenderMode } from '@/hooks/useRenderMode';

interface DecodeWalkthroughProps {
  decode: PolicyDecode;
  source?: 'catalog' | 'upload';
}

export function DecodeWalkthrough({ decode, source = 'catalog' }: DecodeWalkthroughProps) {
  const renderMode = useRenderMode();
  const [force2d, setForce2d] = useForce2d();
  const use3d = renderMode.use3d && !force2d;

  const [chapterIndex, setChapterIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [showWeighing, setShowWeighing] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);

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

  const goNext = () => {
    if (!chapter) return;
    if (stepIndex < chapter.clause_keys.length - 1) {
      setStepIndex(stepIndex + 1);
      return;
    }
    if (chapterIndex < decode.chapters.length - 1) {
      setChapterIndex(chapterIndex + 1);
      setStepIndex(0);
      return;
    }
    setShowWeighing(true);
  };

  const goPrev = () => {
    if (showSimulator) {
      setShowSimulator(false);
      return;
    }
    if (showWeighing) {
      setShowWeighing(false);
      return;
    }
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
      return;
    }
    if (chapterIndex > 0) {
      const prevChapter = decode.chapters[chapterIndex - 1];
      setChapterIndex(chapterIndex - 1);
      setStepIndex(Math.max(prevChapter.clause_keys.length - 1, 0));
    }
  };

  if (showSimulator) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <header className="space-y-2">
          <Link href="/" className="text-sm text-teal-700 hover:underline">
            ← Back to catalog
          </Link>
          <h1 className="text-3xl font-semibold text-slate-900">{decode.identity.plan_name}</h1>
          <p className="text-slate-600">
            {decode.identity.insurer} · {POLICY_TYPE_LABELS[decode.identity.policy_type]}
          </p>
          {source === 'upload' ? (
            <p className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-950">
              From your uploaded document · processed ephemerally · not stored on our servers
            </p>
          ) : null}
        </header>
        <DisclaimerBanner compact />
        <ClaimSimulator decode={decode} />
        <div className="flex justify-between">
          <button
            type="button"
            onClick={goPrev}
            className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium"
          >
            Back to weighing & math
          </button>
          <Link
            href="/"
            className="rounded-full bg-teal-600 px-5 py-2 text-sm font-medium text-white"
          >
            Choose another plan
          </Link>
        </div>
      </div>
    );
  }

  if (showWeighing) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <header className="space-y-2">
          <Link href="/" className="text-sm text-teal-700 hover:underline">
            ← Back to catalog
          </Link>
          <h1 className="text-3xl font-semibold text-slate-900">{decode.identity.plan_name}</h1>
          <p className="text-slate-600">
            {decode.identity.insurer} · {POLICY_TYPE_LABELS[decode.identity.policy_type]}
          </p>
          {source === 'upload' ? (
            <p className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-950">
              From your uploaded document · processed ephemerally · not stored on our servers
            </p>
          ) : null}
        </header>
        <DisclaimerBanner compact />
        <WeighingPanel decode={decode} />
        <DocMathPanel decode={decode} />
        <div className="flex justify-between">
          <button
            type="button"
            onClick={goPrev}
            className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium"
          >
            Back to walkthrough
          </button>
          <button
            type="button"
            onClick={() => setShowSimulator(true)}
            className="rounded-full bg-teal-600 px-5 py-2 text-sm font-medium text-white"
          >
            Would this be covered?
          </button>
        </div>
      </div>
    );
  }

  if (!chapter || !clause) {
    return <p className="p-8 text-slate-600">This plan has no walkthrough steps yet.</p>;
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <header className="space-y-2">
        <Link href="/" className="text-sm text-teal-700 hover:underline">
          ← Back to catalog
        </Link>
        <h1 className="text-3xl font-semibold text-slate-900">{decode.identity.plan_name}</h1>
        <p className="text-slate-600">
          {decode.identity.insurer} · {POLICY_TYPE_LABELS[decode.identity.policy_type]}
        </p>
        <p className="text-sm text-slate-500">{decode.illustrative_note}</p>
        {source === 'upload' ? (
          <p className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-950">
            From your uploaded document · processed ephemerally · not stored on our servers
          </p>
        ) : null}
      </header>

      <DisclaimerBanner compact />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-600">
          Chapter {chapterIndex + 1} of {decode.chapters.length}: <strong>{chapter.title}</strong>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>
            Step {currentAbsoluteStep} of {totalSteps}
          </span>
          <span>·</span>
          <span>{use3d ? renderMode.reason : force2d ? 'Forced 2D' : renderMode.reason}</span>
          {renderMode.use3d ? (
            <button
              type="button"
              onClick={() => setForce2d((v) => !v)}
              className="rounded-full border border-slate-300 px-2 py-1"
            >
              {force2d ? 'Enable 3D' : 'Use 2D'}
            </button>
          ) : null}
        </div>
      </div>

      <ChapterIllustration
        use3d={use3d}
        classification={clause.classification}
        chapterTitle={chapter.title}
        progress={(currentAbsoluteStep / totalSteps) * 100}
      />

      <ClauseStep
        clause={clause}
        chapterTitle={chapter.title}
        stepIndex={stepIndex}
        stepTotal={chapter.clause_keys.length}
      />

      <div className="flex flex-wrap gap-2">
        {decode.chapters.map((ch, index) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => {
              setChapterIndex(index);
              setStepIndex(0);
            }}
            className={`rounded-full px-3 py-1 text-xs ${
              index === chapterIndex
                ? 'bg-teal-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            {ch.title}
          </button>
        ))}
      </div>

      <div className="flex justify-between gap-3">
        <button
          type="button"
          onClick={goPrev}
          disabled={chapterIndex === 0 && stepIndex === 0}
          className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={goNext}
          className="rounded-full bg-teal-600 px-5 py-2 text-sm font-medium text-white"
        >
          {chapterIndex === decode.chapters.length - 1 &&
          stepIndex === chapter.clause_keys.length - 1
            ? 'See weighing & math'
            : 'Next'}
        </button>
      </div>
    </div>
  );
}
