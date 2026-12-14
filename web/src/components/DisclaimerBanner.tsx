import { cn } from '@/lib/utils';

export function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-[var(--r-md)] bg-[var(--clay)] text-ink-soft shadow-[var(--specular-soft),var(--thickness),var(--rim)]',
        compact ? 'px-4 py-2.5 text-xs' : 'px-5 py-4 text-sm',
      )}
    >
      <strong className="font-semibold text-ink">Educational only.</strong> IMIN explains what
      official policy documents say. This is not financial advice, not an endorsement, and not
      affiliated with any insurer.
    </div>
  );
}

export function NotAdviceDisclaimer() {
  return (
    <p className="text-xs leading-relaxed text-ink-mute">
      For understanding this document only — not a recommendation to buy, switch, or hold any
      product.
    </p>
  );
}
