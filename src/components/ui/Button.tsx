import type { ButtonHTMLAttributes, ReactNode } from 'react';

type BaseProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
};

export type ButtonProps =
  | (BaseProps & { variant?: 'primary' | 'secondary' | 'text-link' })
  /** The icon variant has no visible text, so it must have an accessible name. */
  | (BaseProps & { variant: 'icon'; 'aria-label': string });

const BASE =
  'inline-flex items-center justify-center gap-2 font-semibold transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ' +
  'focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS = {
  primary:
    'min-h-[48px] rounded-full bg-light-primary px-6 text-[16px] text-white hover:opacity-90',
  secondary:
    'min-h-[48px] rounded-full border border-light-outline-variant bg-light-surface px-6 ' +
    'text-[16px] text-light-on-surface hover:bg-light-surface-container-low',
  icon:
    'h-[44px] w-[44px] shrink-0 rounded-full bg-light-surface text-light-on-surface ' +
    'hover:bg-light-surface-container',
  'text-link':
    'min-h-[44px] px-2 text-[14px] text-light-secondary underline-offset-4 hover:underline',
} as const;

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    loading = false,
    fullWidth = false,
    className = '',
    children,
    disabled,
    type = 'button',
    ...rest
  } = props;

  const classes = [BASE, VARIANTS[variant], fullWidth ? 'w-full' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="material-symbols-outlined animate-spin text-[20px]"
        >
          progress_activity
        </span>
      ) : null}
      {children}
    </button>
  );
}
