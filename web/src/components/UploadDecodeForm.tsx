'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { PolicyType } from '@/types/policy-decode';
import { POLICY_TYPE_LABELS } from '@/types/policy-decode';
import { uploadPolicyDecode } from '@/lib/api';
import { UploadDecodeError } from '@/lib/upload-errors';
import { saveUploadDecode } from '@/lib/upload-session';
import { cn } from '@/lib/utils';
import { NotAdviceDisclaimer } from '@/components/DisclaimerBanner';
import { UploadErrorPanel } from '@/components/UploadErrorPanel';

const TYPE_ORDER: PolicyType[] = ['health', 'term', 'life', 'savings'];

type UploadPhase = 'idle' | 'uploading' | 'extracting' | 'structuring' | 'error';

const PHASE_LABELS: Record<Exclude<UploadPhase, 'idle' | 'error'>, string> = {
  uploading: 'Uploading your PDF…',
  extracting: 'Reading your policy document…',
  structuring: 'Structuring clauses with citations…',
};

export function UploadDecodeForm() {
  const router = useRouter();
  const [policyType, setPolicyType] = useState<PolicyType>('term');
  const [file, setFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<UploadPhase>('idle');
  const [error, setError] = useState<UploadDecodeError | string | null>(null);

  const busy = phase !== 'idle' && phase !== 'error';

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || busy) return;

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
      if (err instanceof UploadDecodeError) {
        setError(err);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while decoding your policy.',
        );
      }
    } finally {
      window.clearTimeout(extractTimer);
      window.clearTimeout(structureTimer);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {TYPE_ORDER.map((type) => (
          <button
            key={type}
            type="button"
            disabled={busy}
            onClick={() => setPolicyType(type)}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-medium transition',
              policyType === type
                ? 'bg-teal-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
            )}
          >
            {POLICY_TYPE_LABELS[type]}
          </button>
        ))}
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Policy PDF (digital, from insurer email or portal)
        <input
          type="file"
          accept="application/pdf,.pdf"
          disabled={busy}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setError(null);
            setPhase('idle');
          }}
          className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-1 file:text-teal-800"
        />
      </label>

      <NotAdviceDisclaimer />

      {phase !== 'idle' && phase !== 'error' ? (
        <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
          {PHASE_LABELS[phase]} This can take 30–90 seconds. Your PDF is processed in memory and not
          stored on our servers.
        </p>
      ) : null}

      {error ? <UploadErrorPanel error={error} /> : null}

      <button
        type="submit"
        disabled={!file || busy}
        className="w-full rounded-full bg-teal-600 px-5 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? 'Decoding…' : 'Decode my policy'}
      </button>
    </form>
  );
}
