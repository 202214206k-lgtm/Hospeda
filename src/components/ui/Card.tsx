import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'elevated' | 'action' | 'interactive';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

const VARIANTS: Record<CardVariant, string> = {
  elevated:
    'bg-light-surface shadow-[0_2px_8px_rgba(31,41,51,0.08)]',
  action:
    'border border-light-outline-variant bg-light-surface-container-low',
  interactive:
    'cursor-pointer bg-light-surface shadow-[0_2px_8px_rgba(31,41,51,0.08)] ' +
    'transition-shadow hover:shadow-[0_6px_16px_rgba(31,41,51,0.14)] ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary',
};

/**
 * Rounded container. For the interactive variant the caller adds the
 * semantics (role, tabIndex, onClick, onKeyDown).
 */
export function Card({
  variant = 'elevated',
  className = '',
  children,
  ...rest
}: CardProps) {
  const classes = ['rounded-lg p-4', VARIANTS[variant], className]
    .filter(Boolean)
    .join(' ');
  return (
    <div {...rest} className={classes}>
      {children}
    </div>
  );
}
