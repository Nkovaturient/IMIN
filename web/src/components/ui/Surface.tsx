import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * The single surface primitive for the whole product.
 * Six variants — every card, panel and well on the site is one of these.
 * See docs/frontend-revamp.md §3.
 *
 * Depth is built from an ambient + contact shadow pair plus a 1px specular
 * rim. That pair is what reads as a physical object; a single box-shadow
 * never does.
 */
export type SurfaceVariant = 'paper' | 'recessed' | 'clay' | 'metal' | 'glass' | 'glassBlur';

const VARIANT: Record<SurfaceVariant, string> = {
  /* raised sheet you read on */
  paper: 'bg-card surface-grain shadow-[var(--lift-2),var(--specular),var(--thickness),var(--rim)]',
  /* pushed-in well: inputs, tracks, empty states */
  recessed: 'bg-paper-deep shadow-[var(--press),var(--rim)]',
  /* soft matte tile, no gloss — chooser cards, chips */
  clay: 'bg-[var(--clay)] shadow-[var(--lift-1),var(--specular),var(--thickness),var(--rim)]',
  /* machined control face — slider tracks, small toggles */
  metal: 'bg-[var(--clay-deep)] metal-sheen shadow-[var(--specular-soft),var(--press),var(--rim-strong)]',
  /* floating translucent panel over illustration — free to composite */
  glass: 'glass-fake shadow-[var(--lift-2),var(--specular),var(--thickness),var(--rim-strong)]',
  /* the ONE real blur in the product: sticky header only */
  glassBlur:
    'glass-fake backdrop-blur-xl backdrop-saturate-150 shadow-[var(--lift-3),var(--specular),var(--thickness),var(--rim-strong)]',
};

const RADIUS = {
  md: 'rounded-[var(--r-md)]',
  lg: 'rounded-[var(--r-lg)]',
  xl: 'rounded-[var(--r-xl)]',
  full: 'rounded-[var(--r-full)]',
} as const;

const PADDING = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
} as const;

export interface SurfaceProps {
  variant?: SurfaceVariant;
  radius?: keyof typeof RADIUS;
  padding?: keyof typeof PADDING;
  className?: string;
  children?: ReactNode;
  as?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'li';
}

export function Surface({
  variant = 'paper',
  radius = 'lg',
  padding = 'lg',
  className,
  children,
  as: Tag = 'div',
}: SurfaceProps) {
  return (
    <Tag className={cn('relative', VARIANT[variant], RADIUS[radius], PADDING[padding], className)}>
      {children}
    </Tag>
  );
}
