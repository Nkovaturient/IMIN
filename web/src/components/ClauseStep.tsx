'use client';

import type { GroundedField } from '@/types/policy-decode';
import { ClassificationBadge } from '@/components/ClassificationBadge';

interface ClauseStepProps {
  clause: GroundedField;
  chapterTitle: string;
  stepIndex: number;
  stepTotal: number;
}

export function ClauseStep({ clause, chapterTitle, stepIndex, stepTotal }: ClauseStepProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-3xl border border-white/80 bg-white/90 p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <ClassificationBadge classification={clause.classification} />
          <span className="text-xs text-slate-500">
            {chapterTitle} · step {stepIndex + 1} of {stepTotal}
          </span>
        </div>
        <h3 className="mt-3 text-xl font-semibold text-slate-900">{clause.value ?? 'Not specified'}</h3>
        <p className="mt-3 text-base leading-relaxed text-slate-700">{clause.decode}</p>
        {clause.unknown ? (
          <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-600">
            This item is marked unknown in the catalog — not invented.
          </p>
        ) : null}
      </div>

      <div className="rounded-3xl border border-slate-200 bg-slate-950 p-5 text-slate-100 shadow-sm">
        <p className="text-xs uppercase tracking-[0.18em] text-teal-300">As written in the document</p>
        {clause.citation ? (
          <>
            <p className="mt-2 text-sm text-teal-200">{clause.citation.span}</p>
            <blockquote className="mt-4 border-l-4 border-teal-400 pl-4 text-sm leading-relaxed text-slate-100">
              {clause.citation.excerpt}
            </blockquote>
            <p className="mt-4 text-xs text-slate-400">Page {clause.citation.page}</p>
          </>
        ) : (
          <p className="mt-4 text-sm text-slate-400">No citation available for this field.</p>
        )}
      </div>
    </div>
  );
}
