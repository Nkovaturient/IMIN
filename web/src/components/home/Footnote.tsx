import Link from 'next/link';

/** Printed footnote, not an alert box. Small print is a document cue, not a nag. */
export function Footnote() {
  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--clay)]/50">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:grid-cols-[2fr_1fr]">
        <div className="max-w-prose">
          <p className="label">Footnote</p>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            <strong className="font-semibold text-ink">Educational only.</strong> IMIN explains what
            official policy documents say. It is not financial advice, not a recommendation to buy,
            switch or hold any product, and not affiliated with any insurer. Every decode cites the
            clause it came from — read the document if anything matters to a claim.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink-mute">
            IMIN takes no commission from any insurer. That is deliberate: the decode has no
            commercial reason to lean either way.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-2 text-xs text-ink-soft">
          <p className="label">Jump to</p>
          <Link href="#decode" className="w-fit hover:text-ink hover:underline">
            Decode a policy
          </Link>
          <Link href="#how" className="w-fit hover:text-ink hover:underline">
            How it works
          </Link>
        </nav>
        <p className="text-xs text-ink-soft sm:col-span-2">Made for Indian policyholders.</p>
      </div>
    </footer>
  );
}
