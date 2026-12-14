'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DecodeWalkthrough } from '@/components/DecodeWalkthrough';
import { Surface } from '@/components/ui/Surface';
import { buttonStyles } from '@/components/ui/Button';
import type { PolicyDecode } from '@/types/policy-decode';
import { loadUploadDecode } from '@/lib/upload-session';

export default function UploadDecodePage() {
  const [decode, setDecode] = useState<PolicyDecode | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDecode(loadUploadDecode());
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <main id="main" className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="h-4 w-28 animate-pulse rounded-full bg-[var(--clay-deep)]" />
        <div className="mt-3 h-8 w-2/3 animate-pulse rounded-[var(--r-sm)] bg-[var(--clay-deep)]" />
        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)]">
          <div className="h-[268px] animate-pulse rounded-[var(--r-lg)] bg-[var(--clay)]" />
          <div className="h-[268px] animate-pulse rounded-[var(--r-lg)] bg-[var(--clay)]" />
        </div>
        <p className="mt-4 text-sm text-ink-mute">Loading your decode…</p>
      </main>
    );
  }

  if (!decode) {
    return (
      <main id="main" className="mx-auto w-full max-w-2xl px-4 py-16">
        <Surface variant="paper" padding="xl">
          <p className="label">Empty session</p>
          <h1 className="mt-2 text-2xl">No uploaded decode in this tab</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Uploads are decoded in memory and kept in this browser tab only. Opening a new tab, or
            clearing site storage, means uploading the document again.
          </p>
          <Link href="/" className={buttonStyles({ className: 'mt-6' })}>
            Upload a policy
          </Link>
        </Surface>
      </main>
    );
  }

  return (
    <main id="main">
      <DecodeWalkthrough decode={decode} source="upload" />
    </main>
  );
}
