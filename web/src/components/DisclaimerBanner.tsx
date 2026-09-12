export function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`rounded-2xl border border-teal-200 bg-teal-50/80 text-teal-950 ${
        compact ? 'px-4 py-3 text-sm' : 'px-5 py-4 text-sm leading-relaxed'
      }`}
    >
      <strong className="font-semibold">Educational only.</strong> IMIN explains what official policy
      documents say. This is not financial advice, not an endorsement, and not affiliated with any
      insurer.
    </div>
  );
}

export function NotAdviceDisclaimer() {
  return (
    <p className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs leading-relaxed text-orange-950">
      For understanding this document only — not a recommendation to buy, switch, or hold any product.
    </p>
  );
}
