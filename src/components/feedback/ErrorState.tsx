import { Button } from '../ui/Button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  /** When provided, shows a "Reintentar" button. */
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Algo salió mal',
  message = 'No pudimos cargar la información. Inténtalo de nuevo.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="material-symbols-outlined mb-3 text-[48px] text-error"
      >
        error
      </span>
      <h2 className="text-[18px] font-semibold text-light-on-surface">{title}</h2>
      <p className="mt-1 text-[14px] text-light-on-surface-variant">{message}</p>
      {onRetry ? (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          Reintentar
        </Button>
      ) : null}
    </div>
  );
}
