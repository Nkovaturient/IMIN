import Link from 'next/link';
import { DecodeWalkthrough } from '@/components/DecodeWalkthrough';
import { Surface } from '@/components/ui/Surface';
import { buttonStyles } from '@/components/ui/Button';
import { fetchPolicyDecode } from '@/lib/api';

interface DecodePageProps {
  params: Promise<{ planId: string }>;
}

export default async function DecodePage({ params }: DecodePageProps) {
  const { planId } = await params;

  try {
    const decode = await fetchPolicyDecode(planId);
    return (
      <main id="main">
        <DecodeWalkthrough decode={decode} />
      </main>
    );
  } catch {
    return (
      <main id="main" className="mx-auto w-full max-w-2xl px-4 py-16">
        <Surface variant="paper" padding="xl">
          <p className="label">Not found</p>
          <h1 className="mt-2 text-2xl">We don&apos;t have `{planId}` in the catalog</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            The plan id may have changed, or the catalog service may be offline. You can pick
            another plan, or upload the document you actually hold.
          </p>
          <Link href="/" className={buttonStyles({ className: 'mt-6' })}>
            Back to the desk
          </Link>
        </Surface>
      </main>
    );
  }
}
