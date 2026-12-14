import Link from 'next/link';
import { STEPS } from '@/components/home/steps';

export function Ledger() {
  return (
    <section
      id="how"
      className="mx-auto w-full max-w-6xl scroll-mt-6 border-t border-[var(--hairline)] px-4 py-14 lg:py-20"
    >
      <div className="mb-10 max-w-xl">
        <p className="label">The walkthrough</p>
        <h2 className="mt-2 text-2xl">Three moves, in the order you'd ask them</h2>
      </div>

      <ol className="grid gap-x-8 gap-y-9 md:grid-cols-3">
        {STEPS.map((step) => (
          <li key={step.key} className="border-t border-[var(--hairline-strong)] pt-5">
            <div className="flex items-baseline gap-3">
              <span className="engrave font-display text-2xl leading-none text-ink-mute">
                {step.key}
              </span>
              <h3 className="text-lg text-ink">{step.title}</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{step.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[var(--r-lg)] bg-[var(--clay)] px-6 py-5 shadow-[var(--specular),var(--thickness),var(--rim)]">
        <p className="text-sm text-ink-soft">
          Have the document handy? That is the version that actually answers your question.
        </p>
        <Link href="#decode" className="text-sm font-semibold text-brand-deep hover:underline">
          Go to the upload door →
        </Link>
      </div>
    </section>
  );
}
