'use client';

import dynamic from 'next/dynamic';
import type { Classification } from '@/types/policy-decode';
import { ClassificationBadge } from '@/components/ClassificationBadge';

const ChapterScene3D = dynamic(() => import('@/components/ChapterScene3D'), {
  ssr: false,
  loading: () => <div className="min-h-[220px] animate-pulse rounded-3xl bg-teal-50" />,
});

interface ChapterIllustrationProps {
  use3d: boolean;
  classification: Classification;
  chapterTitle: string;
  progress: number;
}

export function ChapterIllustration({
  use3d,
  classification,
  chapterTitle,
  progress,
}: ChapterIllustrationProps) {
  if (use3d) {
    return (
      <div className="overflow-hidden rounded-3xl border border-teal-100 bg-gradient-to-br from-white to-teal-50 shadow-inner">
        <ChapterScene3D classification={classification} progress={progress} />
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-teal-100 bg-gradient-to-br from-white via-orange-50 to-teal-50 p-6 shadow-inner">
      <ClassificationBadge classification={classification} />
      <h3 className="mt-4 text-2xl font-semibold text-slate-900">{chapterTitle}</h3>
      <p className="mt-2 text-sm text-slate-600">
        Light mode walkthrough — same steps, no 3D graphics on this device.
      </p>
      <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/80">
        <div
          className="h-full rounded-full bg-teal-500 transition-all"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
    </div>
  );
}
