import type { ReactNode } from 'react';

interface EmptyStateProps {
  /** Material Symbols icon name, e.g. "favorite". */
  icon: string;
  title: string;
  description?: string;
  /** Optional call to action, usually a Button. */
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="material-symbols-outlined mb-3 text-[48px] text-light-on-surface-variant"
      >
        {icon}
      </span>
      <h2 className="text-[18px] font-semibold text-light-on-surface">{title}</h2>
      {description ? (
        <p className="mt-1 text-[14px] text-light-on-surface-variant">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
