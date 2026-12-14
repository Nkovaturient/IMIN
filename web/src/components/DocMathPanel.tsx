'use client';

import { useMemo, useState } from 'react';
import type { PolicyDecode } from '@/types/policy-decode';
import { runCalculators } from '@/lib/calculators';
import { NotAdviceDisclaimer } from '@/components/DisclaimerBanner';
import { Surface } from '@/components/ui/Surface';

export function DocMathPanel({ decode }: { decode: PolicyDecode }) {
  const [policyYears, setPolicyYears] = useState(10);
  const [exampleHospitalBill, setExampleHospitalBill] = useState(200000);

  const results = useMemo(
    () => runCalculators(decode, { policyYears, exampleHospitalBill }),
    [decode, exampleHospitalBill, policyYears],
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label">Document math</p>
          <h2 className="mt-1.5 text-xl">How this document&apos;s numbers behave</h2>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-ink-mute">
          Change the example inputs. These are illustrations drawn from the wording, not a quote.
        </p>
      </div>

      <Surface variant="paper" padding="lg">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Example policy years</span>
            <input
              type="number"
              min={1}
              max={40}
              value={policyYears}
              onChange={(event) => setPolicyYears(Number(event.target.value) || 1)}
              className="tnum mt-2 h-11 w-full rounded-[var(--r-md)] bg-paper-deep px-3 text-sm text-ink shadow-[var(--press),var(--rim)] outline-none focus-visible:shadow-[var(--press),var(--rim-strong)]"
            />
          </label>

          {decode.identity.policy_type === 'health' ? (
            <label className="block">
              <span className="label">Example hospital bill (₹)</span>
              <input
                type="number"
                min={10000}
                step={10000}
                value={exampleHospitalBill}
                onChange={(event) => setExampleHospitalBill(Number(event.target.value) || 10000)}
                className="tnum mt-2 h-11 w-full rounded-[var(--r-md)] bg-paper-deep px-3 text-sm text-ink shadow-[var(--press),var(--rim)] outline-none focus-visible:shadow-[var(--press),var(--rim-strong)]"
              />
            </label>
          ) : null}
        </div>
      </Surface>

      <div className="grid gap-4 md:grid-cols-2">
        {results.map((result) => (
          <Surface key={result.id} variant="clay" padding="md">
            <h3 className="text-sm font-semibold text-ink">{result.label}</h3>
            <ul className="mt-2.5 space-y-1.5">
              {result.lines.map((line) => (
                <li key={line} className="tnum text-sm leading-relaxed text-ink-soft">
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-[var(--hairline)] pt-2.5">
              <NotAdviceDisclaimer />
            </div>
          </Surface>
        ))}
      </div>
    </section>
  );
}
