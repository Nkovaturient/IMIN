'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import type { PolicyType } from '@/types/policy-decode';
import { POLICY_TYPE_LABELS } from '@/types/policy-decode';
import { uploadPolicyDecode } from '@/lib/api';
import { UploadDecodeError } from '@/lib/upload-errors';
import { saveUploadDecode } from '@/lib/upload-session';
import { cn } from '@/lib/utils';
import { NotAdviceDisclaimer } from '@/components/DisclaimerBanner';
import { UploadErrorPanel } from '@/components/UploadErrorPanel';
import { Button } from '@/components/ui/Button';
import { POLICY_TYPE_ORDER } from '@/components/home/steps';

type UploadPhase = 'idle' | 'uploading' | 'extracting' | 'structuring' | 'error';

const PHASE_COPY: Record<Exclude<UploadPhase, 'idle' | 'error'>, string> = {
  uploading: 'Uploading your file…',
  extracting: 'Reading your policy…',
  structuring: 'Structuring clauses with citations…',
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadDecodeForm({
  policyType,
  onPolicyTypeChange,
}: {
  policyType: PolicyType;
  onPolicyTypeChange: (type: PolicyType) => void;
}) {
  const router = useRouter();
  const inputId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<UploadPhase>('idle');
  const [error, setError] = useState<UploadDecodeError | string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const busy = phase !== 'idle' && phase !== 'error';

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!file) {
      setHint('Choose a file first — a PDF, a scan, or a photo of the policy.');
      inputRef.current?.focus();
      return;
    }

    setHint(null);
    setError(null);
    setPhase('uploading');

    const extractTimer = window.setTimeout(() => setPhase('extracting'), 800);
    const structureTimer = window.setTimeout(() => setPhase('structuring'), 4000);

    try {
      const decode = await uploadPolicyDecode(policyType, file);
      saveUploadDecode(decode);
      router.push('/decode/upload');
    } catch (err) {
      setPhase('error');
      setError(
        err instanceof UploadDecodeError
          ? err
          : err instanceof Error
            ? err.message
            : 'Something went wrong while decoding your policy.',
      );
    } finally {
      window.clearTimeout(extractTimer);
      window.clearTimeout(structureTimer);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
      <div role="group" aria-label="Policy type" className="flex flex-wrap gap-1.5">
        {POLICY_TYPE_ORDER.map((type) => (
          <button
            key={type}
            type="button"
            disabled={busy}
            aria-pressed={policyType === type}
            onClick={() => onPolicyTypeChange(type)}
            className={cn(
              'h-11 rounded-[var(--r-full)] px-3.5 text-xs font-semibold transition-[background-color,box-shadow,color] duration-[var(--dur-fast)] disabled:opacity-60 sm:h-9',
              policyType === type
                ? 'bg-brand text-ink-invert shadow-[var(--lift-1),var(--specular),var(--thickness)]'
                : 'bg-[var(--clay)] text-ink-soft shadow-[var(--specular-soft),var(--thickness),var(--rim)] hover:text-ink',
            )}
          >
            {POLICY_TYPE_LABELS[type]}
          </button>
        ))}
      </div>

      {/* drop area: the native input stays in the a11y tree, the visuals are ours */}
      <label
        htmlFor={inputId}
        className={cn(
          'group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--r-md)] bg-paper-deep px-4 py-7 text-center shadow-[var(--press),var(--rim)] transition-colors duration-[var(--dur-fast)]',
          busy ? 'pointer-events-none opacity-60' : 'hover:bg-[var(--clay)]',
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-[var(--r-full)] bg-[var(--clay)] text-brand-deep shadow-[var(--specular),var(--thickness),var(--rim)]"
        >
          <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M10 14V4m0 0L6.5 7.5M10 4l3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3.5 13.5v1.2A1.8 1.8 0 0 0 5.3 16.5h9.4a1.8 1.8 0 0 0 1.8-1.8v-1.2" strokeLinecap="round" />
          </svg>
        </span>

        {file ? (
          <>
            <span className="max-w-full truncate text-sm font-semibold text-ink">{file.name}</span>
            <span className="text-xs text-ink-mute">
              {formatSize(file.size)} ·{' '}
              <span className="font-semibold text-brand-deep group-hover:underline">change</span>
            </span>
          </>
        ) : (
          <>
            <span className="text-sm font-semibold text-ink">Choose your policy file</span>
            <span className="text-xs text-ink-mute">PDF, scanned PDF, or a photo (JPG/PNG)</span>
          </>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="application/pdf,.pdf,image/jpeg,.jpg,.jpeg,image/png,.png"
          disabled={busy}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setError(null);
            setHint(null);
            setPhase('idle');
          }}
          className="sr-only"
        />
      </label>

      <NotAdviceDisclaimer />

      {busy ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-[var(--r-md)] bg-[var(--clay)] px-4 py-3 shadow-[var(--specular-soft),var(--thickness),var(--rim)]"
        >
          <p className="text-xs font-semibold text-ink">{PHASE_COPY[phase as keyof typeof PHASE_COPY]}</p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-paper-deep shadow-[var(--press)]">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
          </div>
        </div>
      ) : null}

      {error ? <UploadErrorPanel error={error} /> : null}

      <div className="mt-auto pt-1">
        <Button type="submit" size="lg" disabled={busy} className="w-full">
          {busy ? 'Decoding…' : 'Decode my policy'}
        </Button>
        {hint ? (
          <p className="mt-2 text-center text-xs text-ink-mute" role="status">
            {hint}
          </p>
        ) : null}
      </div>
    </form>
  );
}
