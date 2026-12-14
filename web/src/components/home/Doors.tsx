'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { CatalogSummary, PolicyType } from '@/types/policy-decode';
import { POLICY_TYPE_LABELS } from '@/types/policy-decode';
import { cn } from '@/lib/utils';
import { Surface } from '@/components/ui/Surface';
import { UploadDecodeForm } from '@/components/UploadDecodeForm';
import { POLICY_TYPE_ORDER } from '@/components/home/steps';

/**
 * The two ways in. They carry equal weight on purpose: the catalog is the
 * on-ramp, but decoding the document in someone's hand is the actual product,
 * so the upload door is never the dashed afterthought.
 */
export function Doors({ items }: { items: CatalogSummary[] }) {
  /* A single policy type shared by both doors: picking Health on the left
     must not leave Term sitting on the right. */
  const [policyType, setPolicyType] = useState<PolicyType>('term');
  const [selectedInsurer, setSelectedInsurer] = useState<string>('');

  const insurers = useMemo(() => {
    const set = new Set(items.filter((i) => i.policy_type === policyType).map((i) => i.insurer));
    return Array.from(set).sort();
  }, [items, policyType]);

  const plans = useMemo(
    () =>
      items.filter(
        (item) =>
          item.policy_type === policyType &&
          (selectedInsurer ? item.insurer === selectedInsurer : true),
      ),
    [items, selectedInsurer, policyType],
  );

  return (
    <section id="decode" className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 py-14 lg:py-20">
      <div className="mb-8 max-w-xl">
        <p className="label">Start here</p>
        <h2 className="mt-2 text-2xl">Two ways to decode</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Both end in the same walkthrough. Only one of them is your exact document.
        </p>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2">
        {/* ---------- catalog ---------- */}
        <Surface variant="paper" padding="none" className="flex h-full flex-col overflow-hidden">
          <header className="border-b border-[var(--hairline)] px-6 pb-5 pt-6">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-lg text-ink">From the catalog</h3>
              <span className="label">On-ramp</span>
            </div>
            <p className="mt-2 text-sm text-ink-soft">
              Pick a policy type, insurer and plan. Hand-authored decodes of published wording.
            </p>
          </header>

          <div className="flex flex-1 flex-col gap-4 px-6 pb-6 pt-5">
            <div role="group" aria-label="Policy type" className="flex flex-wrap gap-1.5">
              {POLICY_TYPE_ORDER.map((type) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={policyType === type}
                  onClick={() => {
                    setPolicyType(type);
                    setSelectedInsurer('');
                  }}
                  className={cn(
                    'h-11 rounded-[var(--r-full)] px-3.5 text-xs font-semibold transition-[background-color,box-shadow,color] duration-[var(--dur-fast)] sm:h-9',
                    policyType === type
                      ? 'bg-brand text-ink-invert shadow-[var(--lift-1),var(--specular),var(--thickness)]'
                      : 'bg-[var(--clay)] text-ink-soft shadow-[var(--specular-soft),var(--thickness),var(--rim)] hover:text-ink',
                  )}
                >
                  {POLICY_TYPE_LABELS[type]}
                </button>
              ))}
            </div>

            <label className="block">
              <span className="label">Insurer</span>
              <select
                value={selectedInsurer}
                onChange={(event) => setSelectedInsurer(event.target.value)}
                className="mt-2 h-11 w-full appearance-none rounded-[var(--r-md)] bg-paper-deep px-3 pr-9 text-sm text-ink shadow-[var(--press),var(--rim)] outline-none"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%)',
                  backgroundPosition: 'calc(100% - 20px) 19px, calc(100% - 14px) 19px',
                  backgroundSize: '6px 6px, 6px 6px',
                  backgroundRepeat: 'no-repeat',
                }}
              >
                <option value="">All insurers</option>
                {insurers.map((insurer) => (
                  <option key={insurer} value={insurer}>
                    {insurer}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-2">
              {plans.map((plan) => (
                <Link
                  key={plan.id}
                  href={`/decode/${plan.id}`}
                  className="group flex items-center justify-between gap-4 rounded-[var(--r-md)] bg-[var(--clay)] px-4 py-3 shadow-[var(--specular-soft),var(--thickness),var(--rim)] transition-[transform,box-shadow,background-color] duration-[var(--dur-fast)] hover:-translate-y-px hover:bg-[var(--clay-deep)] hover:shadow-[var(--lift-2),var(--specular),var(--thickness),var(--rim)]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {plan.plan_name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-ink-mute">
                      {plan.insurer}
                      {plan.uin ? ` · UIN ${plan.uin}` : ''}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-ink-mute transition-transform duration-[var(--dur-fast)] group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </Link>
              ))}

              {plans.length === 0 ? (
                <p className="rounded-[var(--r-md)] bg-paper-deep px-4 py-6 text-center text-sm text-ink-mute shadow-[var(--press)]">
                  No plans for this filter yet — use the upload door instead.
                </p>
              ) : null}
            </div>

            <p className="mt-auto border-t border-[var(--hairline)] pt-4 text-xs leading-relaxed text-ink-mute">
              {plans.length} {plans.length === 1 ? 'plan' : 'plans'} in this view. Every entry is
              hand-decoded from the insurer&apos;s published wording — the upload door is for the
              document you actually hold.
            </p>
          </div>
        </Surface>

        {/* ---------- upload ---------- */}
        <Surface
          variant="paper"
          padding="none"
          className="flex h-full flex-col overflow-hidden ring-1 ring-[var(--brand)]/25"
        >
          <header className="border-b border-[var(--hairline)] bg-brand-tint/40 px-6 pb-5 pt-6">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-lg text-ink">Your own policy</h3>
              <span className="label text-brand-deep">The real thing</span>
            </div>
            <p className="mt-2 text-sm text-ink-soft">
              Upload the issued document. Your riders, your waiting periods, your exclusions.
            </p>
          </header>

          <div className="flex flex-1 flex-col gap-4 px-6 pb-6 pt-5">
            <UploadDecodeForm policyType={policyType} onPolicyTypeChange={setPolicyType} />
          </div>
        </Surface>
      </div>
    </section>
  );
}
