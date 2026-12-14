import { Doors } from '@/components/home/Doors';
import { Footnote } from '@/components/home/Footnote';
import { Hero } from '@/components/home/Hero';
import { Ledger } from '@/components/home/Ledger';
import { SiteHeader } from '@/components/home/SiteHeader';
import { Surface } from '@/components/ui/Surface';
import { fetchCatalog } from '@/lib/api';

export default async function HomePage() {
  try {
    const catalog = await fetchCatalog();
    return (
      <>
        <SiteHeader />
        <main id="main">
          <Hero />
          <Doors items={catalog.items} />
          <Ledger />
        </main>
        <Footnote />
      </>
    );
  } catch {
    return <CatalogUnavailable />;
  }
}

/** The API is a separate process, so "down" is a normal state, not an error. */
function CatalogUnavailable() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <section className="mx-auto w-full max-w-3xl px-4 py-14">
          <Surface variant="paper" padding="xl">
            <p className="label">Catalog offline</p>
            <h2 className="mt-2 text-xl">The decode service isn&apos;t running</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              IMIN reads policy documents in a separate FastAPI process. Start it, then reload this
              page — uploads work the same way once it&apos;s up.
            </p>
            <pre className="mt-5 overflow-x-auto rounded-[var(--r-md)] bg-paper-deep px-4 py-3 text-xs text-ink shadow-[var(--press),var(--rim)]">
              <code>{`cd IMIN/extract
.venv/bin/uvicorn imin.main:app --reload --port 8000`}</code>
            </pre>
          </Surface>
        </section>
      </main>
      <Footnote />
    </>
  );
}
