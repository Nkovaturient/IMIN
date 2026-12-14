import Link from 'next/link';
import { DeskScene } from '@/components/home/DeskScene';
import { buttonStyles } from '@/components/ui/Button';

/**
 * The LCP element lives here: a plain server-rendered <h1>. No animation, no
 * blur, no webfont above it in the tree, and the scene beside it is inline SVG
 * that costs no request and no hydration.
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--hairline)]">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-7 px-4 pb-10 pt-10 lg:grid-cols-[1.02fr_1fr] lg:gap-6 lg:pb-20 lg:pt-16">
        <div className="relative z-10">
          <p className="label">Insurance, decoded</p>

          <h1 className="mt-4 text-3xl text-ink">
            Know what your policy <em className="italic">actually</em> covers.
          </h1>

          <p className="measure mt-5 text-md text-ink-soft">
            IMIN walks you through the document you already hold — clause by clause, in plain
            language, with the numbers shown. Not what you should buy. What you already bought.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="#decode" className={buttonStyles({ size: 'lg' })}>
              Decode my policy
            </Link>
            <Link href="#how" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
              How it works
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-mute">
            <li className="flex items-center gap-2">
              <Dot /> Free to use
            </li>
            <li className="flex items-center gap-2">
              <Dot /> No commission, ever
            </li>
            <li className="flex items-center gap-2">
              <Dot /> Uploads processed in memory, never stored
            </li>
          </ul>
        </div>

        <DeskScene className="relative mx-auto w-full max-w-[560px] lg:max-w-none" />
      </div>
    </section>
  );
}

function Dot() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-1.5 rounded-full bg-brand shadow-[var(--rim)]"
    />
  );
}
