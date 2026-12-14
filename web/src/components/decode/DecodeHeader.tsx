import Link from 'next/link';
import type { PolicyDecode } from '@/types/policy-decode';
import { POLICY_TYPE_LABELS } from '@/types/policy-decode';

/**
 * The masthead of the reading room: what document you are looking at, where it
 * came from, and the honesty note about it. Provenance is part of the design —
 * an uploaded decode must never be mistakable for a catalog one.
 */
export function DecodeHeader({
  decode,
  source,
  compact = false,
}: {
  decode: PolicyDecode;
  source: 'catalog' | 'upload';
  compact?: boolean;
}) {
  return (
    <header className={compact ? 'space-y-1.5' : 'space-y-2'}>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft transition-colors hover:text-ink"
      >
        <span aria-hidden="true">←</span> Back to the desk
      </Link>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className={compact ? 'text-xl text-ink' : 'text-2xl text-ink'}>
          {decode.identity.plan_name}
        </h1>
        <span className="label">
          {decode.identity.insurer} · {POLICY_TYPE_LABELS[decode.identity.policy_type]}
          {decode.identity.uin ? ` · UIN ${decode.identity.uin}` : ''}
        </span>
      </div>

      {source === 'upload' ? (
        <p className="flex flex-wrap items-center gap-2 rounded-[var(--r-md)] bg-[var(--conditional-bg)] px-3 py-2 text-xs text-[var(--conditional-ink)] shadow-[var(--specular-soft),var(--thickness),var(--rim)]">
          <span
            aria-hidden="true"
            className="inline-block size-1.5 shrink-0 rounded-full bg-current"
          />
          From your uploaded document — processed in memory, never stored on our servers.
        </p>
      ) : null}

      {compact ? null : (
        <p className="max-w-prose text-xs leading-relaxed text-ink-mute">
          {decode.illustrative_note}
        </p>
      )}
    </header>
  );
}
