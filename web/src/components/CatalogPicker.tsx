'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { CatalogSummary, PolicyType } from '@/types/policy-decode';
import { POLICY_TYPE_LABELS } from '@/types/policy-decode';
import { cn } from '@/lib/utils';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
import { UploadDecodeForm } from '@/components/UploadDecodeForm';

const TYPE_ORDER: PolicyType[] = ['health', 'term', 'life', 'savings'];

interface CatalogPickerProps {
  items: CatalogSummary[];
}

export function CatalogPicker({ items }: CatalogPickerProps) {
  const [selectedType, setSelectedType] = useState<PolicyType>('health');
  const [selectedInsurer, setSelectedInsurer] = useState<string>('');

  const insurers = useMemo(() => {
    const set = new Set(items.filter((i) => i.policy_type === selectedType).map((i) => i.insurer));
    return Array.from(set).sort();
  }, [items, selectedType]);

  const plans = useMemo(() => {
    return items.filter(
      (item) =>
        item.policy_type === selectedType &&
        (selectedInsurer ? item.insurer === selectedInsurer : true),
    );
  }, [items, selectedInsurer, selectedType]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
      <header className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-700">IMIN</p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-slate-900">
          Understand your insurance policy — step by step
        </h1>
        <p className="max-w-2xl text-lg text-slate-600">
          A friendly walkthrough of what a policy actually covers, what it does not, and how the
          numbers work — from official documents, for ordinary people.
        </p>
      </header>

      <DisclaimerBanner />

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-sm backdrop-blur">
          <h2 className="text-lg font-semibold text-slate-900">Decode by catalog</h2>
          <p className="mt-2 text-sm text-slate-600">
            Pick a policy type, insurer, and plan to walk through its official wording.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {TYPE_ORDER.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setSelectedType(type);
                  setSelectedInsurer('');
                }}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium transition',
                  selectedType === type
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
                )}
              >
                {POLICY_TYPE_LABELS[type]}
              </button>
            ))}
          </div>

          <label className="mt-5 block text-sm font-medium text-slate-700">
            Insurer
            <select
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              value={selectedInsurer}
              onChange={(e) => setSelectedInsurer(e.target.value)}
            >
              <option value="">All insurers</option>
              {insurers.map((insurer) => (
                <option key={insurer} value={insurer}>
                  {insurer}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-5 space-y-3">
            {plans.map((plan) => (
              <Link
                key={plan.id}
                href={`/decode/${plan.id}`}
                className="block rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 transition hover:border-teal-300 hover:bg-teal-50/50"
              >
                <div className="font-medium text-slate-900">{plan.plan_name}</div>
                <div className="mt-1 text-sm text-slate-600">{plan.insurer}</div>
                {plan.uin ? (
                  <div className="mt-1 text-xs text-slate-500">UIN: {plan.uin}</div>
                ) : null}
              </Link>
            ))}
            {plans.length === 0 ? (
              <p className="text-sm text-slate-500">No plans in catalog for this filter yet.</p>
            ) : null}
          </div>
        </section>

        <section className="rounded-3xl border border-dashed border-teal-200 bg-white/60 p-6">
          <h2 className="text-lg font-semibold text-slate-900">Decode by upload</h2>
          <p className="mt-2 text-sm text-slate-600">
            Upload your issued policy PDF. Same walkthrough, your exact document — processed in
            memory only, never stored on our servers.
          </p>
          <div className="mt-5">
            <UploadDecodeForm />
          </div>
        </section>
      </div>
    </div>
  );
}
