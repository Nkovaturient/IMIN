'use client';

import { formatUploadErrorForDisplay, UploadDecodeError } from '@/lib/upload-errors';

export function UploadErrorPanel({ error }: { error: UploadDecodeError | string }) {
  const display =
    typeof error === 'string'
      ? { title: 'That did not work', message: error, hint: null }
      : formatUploadErrorForDisplay(error);

  return (
    <div
      role="alert"
      className="rounded-[var(--r-md)] border border-[var(--excluded-edge)] bg-[var(--excluded-bg)] px-4 py-3 text-sm text-[var(--excluded-ink)]"
    >
      <p className="font-semibold">{display.title}</p>
      <p className="mt-1 leading-relaxed">{display.message}</p>
      {display.hint ? (
        <p className="mt-2 text-xs leading-relaxed opacity-90">{display.hint}</p>
      ) : null}
    </div>
  );
}
