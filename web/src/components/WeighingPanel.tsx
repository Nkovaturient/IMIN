'use client';

import type { PolicyDecode } from '@/types/policy-decode';
import { WEIGHING_LABELS, type WeighingSide } from '@/types/policy-decode';
import { ClassificationBadge } from '@/components/ClassificationBadge';
import { BalanceScale } from '@/components/decode/BalanceScale';
import { Surface } from '@/components/ui/Surface';

const SIDES: WeighingSide[] = ['gives', 'withholds', 'costs'];

export function WeighingPanel({ decode }: { decode: PolicyDecode }) {
  const counts = SIDES.reduce<Record<WeighingSide, number>>(
    (acc, side) => {
      acc[side] = decode.weighing.filter((row) => row.side === side).length;
      return acc;
    },
    { gives: 0, withholds: 0, costs: 0 },
  );

  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        <Surface variant="clay" padding="md" className="flex flex-col justify-between">
          <p className="label">The balance of this document</p>
          <BalanceScale
            gives={counts.gives}
            withholds={counts.withholds}
            costs={counts.costs}
          />
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">
            Every line below is tied to cited wording — not to an advisor&apos;s opinion.
          </p>
        </Surface>

        <div className="grid gap-4 sm:grid-cols-3">
          {SIDES.map((side) => {
            const rows = decode.weighing.filter((row) => row.side === side);
            return (
              <Surface key={side} variant="paper" padding="md" className="flex flex-col">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-ink">{WEIGHING_LABELS[side]}</h3>
                  <span className="tnum text-[11px] font-semibold text-ink-mute">
                    {rows.length}
                  </span>
                </div>

                <ul className="mt-3 space-y-3">
                  {rows.length === 0 ? (
                    <li className="text-xs text-ink-mute">Nothing listed.</li>
                  ) : null}
                  {rows.map((row) => {
                    const clause = decode.clauses[row.field_key];
                    return (
                      <li
                        key={`${side}-${row.field_key}`}
                        className="border-t border-[var(--hairline)] pt-2.5 first:border-0 first:pt-0"
                      >
                        <p className="text-sm leading-snug text-ink">{row.label}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {clause ? (
                            <>
                              <ClassificationBadge classification={clause.classification} />
                              {clause.citation ? (
                                <span className="tnum text-[11px] text-ink-mute">
                                  p.{clause.citation.page}
                                </span>
                              ) : null}
                            </>
                          ) : (
                            <span className="text-[11px] text-ink-mute">unknown</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Surface>
            );
          })}
        </div>
      </div>
    </section>
  );
}
