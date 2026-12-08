/** Fixed notice shown to suspended users, who browse in read-only mode. */
export function SuspendedBanner() {
  return (
    <div
      role="status"
      className="flex items-start gap-2 bg-[#FDECEA] px-5 py-3 text-error"
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
        block
      </span>
      <div>
        <p className="text-[14px] font-semibold">Tu cuenta está suspendida</p>
        <p className="text-[12px]">Estás en modo solo lectura.</p>
      </div>
    </div>
  );
}
