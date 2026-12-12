import { useEffect, useRef, useState } from "react";
import api from "../../api/api";
import PasswordInput from "../auth/PasswordInput";

// Asks for the signed-in teacher's password before the kiosk tab is
// unlocked. The server checks the password; this modal never compares it.
function ExitKioskModal({ open, onCancel, onConfirmed }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const formRef = useRef(null);

  // Clear the field and focus it each time the modal opens.
  useEffect(() => {
    if (!open) return;
    setPassword("");
    setError("");
    formRef.current?.querySelector("input")?.focus();
  }, [open]);

  // Escape closes the modal.
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !checking) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, checking, onCancel]);

  if (!open) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!password) {
      setError("Enter your password.");
      return;
    }

    try {
      setChecking(true);
      setError("");
      await api.post("/auth/teacher/verify-password", { password });
      setPassword("");
      onConfirmed();
    } catch (err) {
      setError(err.response?.data?.message || "Could not check the password.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !checking && onCancel()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-kiosk-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-[#fffdf8] p-6 text-left shadow-xl"
      >
        <h2 id="exit-kiosk-title" className="text-lg font-bold text-[#06284d]">
          Exit kiosk mode?
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Teacher only. Enter your account password to return to the dashboard.
        </p>

        <form ref={formRef} onSubmit={handleSubmit} className="mt-4">
          <label
            htmlFor="exit-kiosk-password"
            className="mb-1.5 block text-sm font-semibold text-[#06284d]"
          >
            Teacher password
          </label>
          <PasswordInput
            id="exit-kiosk-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="off"
          />

          {error && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={checking}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              Stay in kiosk
            </button>

            <button
              type="submit"
              disabled={checking}
              className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b3a68] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checking ? "Checking..." : "Exit kiosk"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ExitKioskModal;
