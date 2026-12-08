import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { Button } from './Button';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/**
 * Centered dialog built on the native <dialog> element: it traps focus,
 * closes with Esc and is exposed to assistive tech as a modal.
 */
export function Modal({ open, onClose, title, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop targets the dialog element itself.
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-40px)] max-w-[390px] rounded-lg bg-light-surface p-0 text-light-on-surface shadow-[0_8px_32px_rgba(31,41,51,0.24)] backdrop:bg-black/40"
    >
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <h2 id={titleId} className="text-[20px] font-semibold">
            {title}
          </h2>
          <Button variant="icon" aria-label="Cerrar" onClick={onClose}>
            <span aria-hidden="true" className="material-symbols-outlined">
              close
            </span>
          </Button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
