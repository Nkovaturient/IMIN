import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Buttons are pressed objects, not coloured rectangles: a specular top rim at
 * rest, an inset shadow and a 1px travel when active.
 *
 * `buttonStyles()` is exported separately so `<Link>` can wear the same skin
 * without nesting an <a> inside a <button>.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'quiet';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold ' +
  'transition-[transform,box-shadow,background-color] duration-[var(--dur-fast)] ease-[var(--ease-out)] ' +
  'active:translate-y-px disabled:pointer-events-none disabled:opacity-60';

const VARIANT: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-ink-invert shadow-[var(--lift-1),var(--specular),var(--thickness)] ' +
    'hover:bg-brand-deep active:shadow-[var(--press)]',
  secondary:
    'bg-[var(--clay)] text-ink shadow-[var(--lift-1),var(--specular),var(--thickness),var(--rim)] ' +
    'hover:bg-[var(--clay-deep)] active:shadow-[var(--press)]',
  ghost:
    'bg-transparent text-ink-soft shadow-[var(--rim)] hover:bg-[var(--clay)] hover:text-ink ' +
    'active:shadow-[var(--press)]',
  quiet: 'bg-transparent text-ink-soft hover:text-ink hover:bg-[var(--clay)]',
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-9 min-h-9 rounded-[var(--r-sm)] px-3 text-xs',
  md: 'h-11 min-h-11 rounded-[var(--r-md)] px-5 text-sm',
  lg: 'h-12 min-h-12 rounded-[var(--r-md)] px-6 text-base',
};

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(BASE, VARIANT[variant], SIZE[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}
