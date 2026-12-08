import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";
import { FiKey, FiShield } from "react-icons/fi";

const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const resetToken = location.state?.resetToken;
  const email = location.state?.email;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!resetToken) {
      toast.error("Invalid password reset session.");
      navigate("/forgot-password");
      return;
    }
    if (!newPassword) {
      toast.error("Enter your new password");
    }

    if (!passwordRegex.test(newPassword)) {
      toast.error(
        "Password must be at least 8 characters and contain one uppercase letter and one number.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Password do not match");
    }
    try {
      console.log({ email, resetToken, newPassword, confirmPassword });
      const response = await api.post("/auth/reset-password", {
        resetToken,
        newPassword,
        confirmPassword,
        email,
      });
      toast.success(response.data.message || "Password updated successfully");
      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    }
  };
  return (
    <div className="min-h-screen bg-[#f7f4eb] text-[#06284d]">
      <header className="border-b border-[#ddd6c7] bg-[#fbfaf6]">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div>
            <h1 className="text-sm font-bold text-[#06284d]">BallotCircle</h1>

            <p className="mt-1 text-[9px] uppercase tracking-wide text-[#8a8478]">
              Campus Election Services
            </p>
          </div>
        </div>
      </header>

      <main className="relative min-h-[calc(100vh-113px)] overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0px, transparent 39px, #e7e1d5 40px)",
            }}
          />

          <div className="absolute left-[13%] top-[22%] rotate-12 text-4xl text-[#e8dfcf]">
            ✎
          </div>

          <div className="absolute right-[14%] top-[26%] -rotate-12 text-4xl text-[#e8dfcf]">
            ◇
          </div>

          <div className="absolute bottom-[18%] left-[14%] rotate-12 text-3xl text-[#e8dfcf]">
            ◫
          </div>

          <div className="absolute bottom-[20%] right-[13%] -rotate-12 text-3xl text-[#e8dfcf]">
            ✦
          </div>
          <div className="absolute bottom-0 left-[8%] top-0 border-l border-[#e8b6b6] opacity-50" />
        </div>

        <div className="relative flex min-h-[calc(100vh-113px)] items-center justify-center px-4 py-10">
          <div className="w-full max-w-[390px]">
            <div className="relative border border-[#ded7c9] bg-[#fffdf8] px-7 py-8 shadow-[0_8px_30px_rgba(6,40,77,0.10)]">
              <div className="absolute left-1/2 top-0 h-[4px] w-14 -translate-x-1/2 rounded-b-full bg-[#f5b51b]" />

              <div className="text-center">
                <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-[#f1dfb0] bg-[#fff8df] text-[#a56a00]">
                  <FiKey className="h-5 w-5" />
                </div>

                <h2 className="text-[23px] font-bold tracking-tight text-[#06284d]">
                  Password Reset
                </h2>

                <p className="mt-1 text-xs text-[#7c766b]">
                  Enter your password to reset
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-[#4b5563]"
                  >
                    New Password
                  </label>

                  <div className="relative">
                    <FiShield className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a09a8e]" />

                    <input
                      id="newPassword"
                      name="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter your new password"
                      className="w-full border border-[#d8d1c3] bg-[#fffefa] py-2.5 pl-9 pr-3 text-xs text-[#374151] outline-none transition placeholder:text-[#aaa398] focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-[#4b5563]"
                  >
                    Confirm Password
                  </label>

                  <div className="relative">
                    <FiShield className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a09a8e]" />

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your new password"
                      className="w-full border border-[#d8d1c3] bg-[#fffefa] py-2.5 pl-9 pr-3 text-xs text-[#374151] outline-none transition placeholder:text-[#aaa398] focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 bg-[#06284d] py-3 text-xs font-bold text-white transition hover:bg-[#041d38]"
                >
                  Reset Password
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ResetPassword;
