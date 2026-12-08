import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'verified'
  | 'instant'
  | 'confirmed'
  | 'pending'
  | 'cancelled'
  | 'rejected'
  | 'expired';

interface BadgeProps {
  variant: BadgeVariant;
  /** Overrides the default Spanish label. */
  children?: ReactNode;
  className?: string;
}

const LABELS: Record<BadgeVariant, string> = {
  verified: 'Anfitrión verificado',
  instant: 'Reserva inmediata',
  confirmed: 'Confirmada',
  pending: 'Pendiente',
  cancelled: 'Cancelada',
  rejected: 'Rechazada',
  expired: 'Expirada',
};

const STYLES: Record<BadgeVariant, string> = {
  verified: 'bg-light-secondary-container text-light-on-secondary-container',
  instant: 'bg-light-primary-container text-light-on-primary-container',
  confirmed: 'bg-light-secondary-container text-light-on-secondary-container',
  pending: 'bg-[#FEF3E2] text-warning',
  cancelled: 'bg-light-surface-container-high text-light-on-surface-variant',
  rejected: 'bg-[#FDECEA] text-error',
  expired: 'bg-light-surface-container text-light-on-surface-variant',
};

export function Badge({ variant, children, className = '' }: BadgeProps) {
  const classes = [
    'inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold leading-none',
    STYLES[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return <span className={classes}>{children ?? LABELS[variant]}</span>;
}
