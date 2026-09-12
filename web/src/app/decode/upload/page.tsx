'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DecodeWalkthrough } from '@/components/DecodeWalkthrough';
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
    return <p className="px-4 py-16 text-slate-600">Loading your decode…</p>;
  }

  if (!decode) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-semibold text-slate-900">No uploaded decode in this session</h1>
        <p className="mt-3 text-slate-600">
          Upload a policy PDF from the home page. Decodes stay in this browser tab only — opening a
          new tab or clearing storage requires uploading again.
        </p>
        <Link href="/" className="mt-6 inline-block text-teal-700 hover:underline">
          ← Upload a policy
        </Link>
      </main>
    );
  }

  return (
    <main>
      <DecodeWalkthrough decode={decode} source="upload" />
    </main>
  );
}
