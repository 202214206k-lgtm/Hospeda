import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

interface ContextualHeaderProps {
  title: string;
  /** Show the back button (default true). */
  showBack?: boolean;
  /** Custom back action; by default goes to the previous screen. */
  onBack?: () => void;
  /** Optional actions on the right, e.g. share or favorite buttons. */
  actions?: ReactNode;
}

/** Sticky top bar for inner screens: back button, title and actions. */
export function ContextualHeader({
  title,
  showBack = true,
  onBack,
  actions,
}: ContextualHeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-10 flex min-h-[56px] items-center gap-2 border-b border-light-outline-variant bg-light-surface px-3">
      {showBack ? (
        <Button
          variant="icon"
          aria-label="Volver"
          onClick={onBack ?? (() => navigate(-1))}
        >
          <span aria-hidden="true" className="material-symbols-outlined">
            arrow_back
          </span>
        </Button>
      ) : null}
      <h1 className="min-w-0 flex-1 truncate text-[18px] font-semibold">{title}</h1>
      {actions ? <div className="flex items-center gap-1">{actions}</div> : null}
    </header>
  );
}
