import { useEffect, useRef } from "react";

// Asks "Are you sure?" before logging out. Used by both sidebars.
function LogoutConfirmModal({ open, onCancel, onConfirm, loggingOut }) {
  const cancelButtonRef = useRef(null);

  // Focus "Stay signed in" when the modal opens, and let Escape close it.
  useEffect(() => {
    if (!open) return;

    cancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loggingOut) onCancel();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, loggingOut, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !loggingOut && onCancel()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-[#fffdf8] p-6 text-left shadow-xl"
      >
        <h2 id="logout-title" className="text-lg font-bold text-[#06284d]">
          Log out of BallotCircle?
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          You will need to sign in again to continue.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            disabled={loggingOut}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            Stay signed in
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loggingOut}
            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogoutConfirmModal;
