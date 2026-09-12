'use client';

import { useMemo, useState } from 'react';
import type { PolicyDecode } from '@/types/policy-decode';
import { runCalculators } from '@/lib/calculators';
import { NotAdviceDisclaimer } from '@/components/DisclaimerBanner';

interface DocMathPanelProps {
  decode: PolicyDecode;
}

export function DocMathPanel({ decode }: DocMathPanelProps) {
  const [policyYears, setPolicyYears] = useState(10);
  const [exampleHospitalBill, setExampleHospitalBill] = useState(200000);

  const results = useMemo(
    () => runCalculators(decode, { policyYears, exampleHospitalBill }),
    [decode, exampleHospitalBill, policyYears],
  );

  return (
    <section className="rounded-3xl border border-white/80 bg-white/90 p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">Document math & illustrative examples</h3>
      <p className="mt-1 text-sm text-slate-600">
        Adjust the example inputs to see how this document&apos;s numbers behave — not what you should buy.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-slate-700">
          Example policy years
          <input
            type="number"
            min={1}
            max={40}
            value={policyYears}
            onChange={(e) => setPolicyYears(Number(e.target.value) || 1)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
          />
        </label>
        {decode.identity.policy_type === 'health' ? (
          <label className="text-sm text-slate-700">
            Example hospital bill (₹)
            <input
              type="number"
              min={10000}
              step={10000}
              value={exampleHospitalBill}
              onChange={(e) => setExampleHospitalBill(Number(e.target.value) || 10000)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </label>
        ) : null}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {results.map((result) => (
          <div key={result.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="font-medium text-slate-900">{result.label}</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {result.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <div className="mt-3">
              <NotAdviceDisclaimer />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
