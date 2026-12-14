import Link from 'next/link';
import { Surface } from '@/components/ui/Surface';

/**
 * The only sticky, blurred surface in the product. It genuinely overlaps moving
 * content while you scroll, which is the one case where backdrop-filter earns
 * its compositing cost.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30">
      <Surface
        variant="glassBlur"
        radius="md"
        padding="none"
        className="flex h-14 w-full items-center justify-between gap-4 rounded-none border-b border-[var(--hairline)] px-4 shadow-[var(--lift-1),var(--rim)] sm:px-6"
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-[var(--r-sm)] bg-brand text-[11px] font-bold text-ink-invert shadow-[var(--lift-1),var(--specular),var(--thickness)]"
          >
            I
          </span>
          <span className="font-display text-base font-semibold tracking-tight text-ink">IMIN</span>
        </Link>

        <nav className="flex items-center gap-4 text-xs text-ink-soft">
          <Link href="#how" className="hidden hover:text-ink sm:inline">
            How it works
          </Link>
          <Link
            href="#decode"
            className="rounded-[var(--r-full)] bg-brand px-3.5 py-1.5 font-semibold text-ink-invert shadow-[var(--lift-1),var(--specular),var(--thickness)]"
          >
            Decode
          </Link>
        </nav>
        </div>
      </Surface>
    </header>
  );
}
