import Link from 'next/link';
import { DecodeWalkthrough } from '@/components/DecodeWalkthrough';
import { fetchPolicyDecode } from '@/lib/api';

interface DecodePageProps {
  params: Promise<{ planId: string }>;
}

export default async function DecodePage({ params }: DecodePageProps) {
  const { planId } = await params;

  try {
    const decode = await fetchPolicyDecode(planId);
    return (
      <main>
        <DecodeWalkthrough decode={decode} />
      </main>
    );
  } catch {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-semibold text-slate-900">Plan not found</h1>
        <p className="mt-3 text-slate-600">We could not load `{planId}` from the catalog.</p>
        <Link href="/" className="mt-6 inline-block text-teal-700 hover:underline">
          ← Back to catalog
        </Link>
      </main>
    );
  }
}
