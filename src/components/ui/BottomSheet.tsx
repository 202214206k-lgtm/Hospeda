import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { Button } from './Button';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Sheet anchored to the bottom of the 430 px column, built on <dialog>. */
export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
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
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto max-h-[90vh] w-full max-w-[430px] overflow-y-auto rounded-b-none rounded-t-[20px] bg-light-surface p-0 text-light-on-surface shadow-[0_-8px_32px_rgba(31,41,51,0.24)] backdrop:bg-black/40"
    >
      <div className="px-5 pb-6 pt-3">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-light-outline-variant"
        />
        <div className="mb-3 flex items-center justify-between gap-2">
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
