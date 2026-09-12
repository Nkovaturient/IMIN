'use client';

import type { PolicyDecode } from '@/types/policy-decode';
import { WEIGHING_LABELS } from '@/types/policy-decode';
import { ClassificationBadge } from '@/components/ClassificationBadge';

interface WeighingPanelProps {
  decode: PolicyDecode;
}

export function WeighingPanel({ decode }: WeighingPanelProps) {
  const sides = ['gives', 'withholds', 'costs'] as const;

  return (
    <section className="rounded-3xl border border-white/80 bg-white/90 p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">What the document gives, withholds, and costs</h3>
      <p className="mt-1 text-sm text-slate-600">Each row is tied to official wording — not expert opinion.</p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {sides.map((side) => {
          const rows = decode.weighing.filter((row) => row.side === side);
          return (
            <div key={side} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
                {WEIGHING_LABELS[side]}
              </h4>
              <ul className="mt-3 space-y-3">
                {rows.map((row) => {
                  const clause = decode.clauses[row.field_key];
                  return (
                    <li key={`${side}-${row.field_key}`} className="text-sm text-slate-700">
                      <div>{row.label}</div>
                      {clause ? (
                        <div className="mt-1 flex items-center gap-2">
                          <ClassificationBadge classification={clause.classification} />
                          {clause.citation ? (
                            <span className="text-xs text-slate-500">p.{clause.citation.page}</span>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">unknown</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
