import { CatalogPicker } from '@/components/CatalogPicker';
import { fetchCatalog } from '@/lib/api';

export default async function HomePage() {
  let items: Awaited<ReturnType<typeof fetchCatalog>>['items'] = [];
  let error: string | null = null;

  try {
    const catalog = await fetchCatalog();
    items = catalog.items;
  } catch {
    error =
      'Could not reach the IMIN API. Start the extract service with: cd IMIN/extract && .venv/bin/uvicorn imin.main:app --reload';
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold text-slate-900">IMIN</h1>
        <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </p>
      </main>
    );
  }

  return (
    <main>
      <CatalogPicker items={items} />
    </main>
  );
}
