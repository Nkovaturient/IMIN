import type { Classification } from '@/types/policy-decode';
import { cn } from '@/lib/utils';

export function classificationStyles(classification: Classification): string {
  switch (classification) {
    case 'covered':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'excluded':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'conditional':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'neutral':
      return 'bg-slate-50 text-slate-700 border-slate-200';
    default: {
      const _exhaustive: never = classification;
      return _exhaustive;
    }
  }
}

export function ClassificationBadge({
  classification,
  className,
}: {
  classification: Classification;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium',
        classificationStyles(classification),
        className,
      )}
    >
      {classification}
    </span>
  );
}
