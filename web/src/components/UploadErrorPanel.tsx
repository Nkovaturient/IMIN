'use client';

import { formatUploadErrorForDisplay, UploadDecodeError } from '@/lib/upload-errors';

export function UploadErrorPanel({ error }: { error: UploadDecodeError | string }) {
  if (typeof error === 'string') {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
        {error}
      </div>
    );
  }

  const display = formatUploadErrorForDisplay(error);

  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-950">
      <p className="font-medium">{display.title}</p>
      <p className="mt-1 leading-relaxed">{display.message}</p>
      {display.hint ? (
        <p className="mt-2 text-xs leading-relaxed text-rose-800">{display.hint}</p>
      ) : null}
    </div>
  );
}
