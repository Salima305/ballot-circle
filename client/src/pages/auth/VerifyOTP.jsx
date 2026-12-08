import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";
import { FiMail } from "react-icons/fi";
import { useRef } from "react";

function VerifyOTP() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;
  const otpRefs = useRef([]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email information is missing");
      navigate("/forgot-password");
      return;
    }

    if (!otp.trim()) {
      toast.error("Please enter the OTP");
      return;
    }
    try {
      setLoading(true);
      const response = await api.post("/auth/verify-otp", {
        email,
        otp: otp.trim(),
      });
      const resetToken = response.data.data.resetToken;
      toast.success(response.data.message || "OTP verified successfully");

      navigate("/reset-password", {
        state: { resetToken, email },
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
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
                  <FiMail className="h-5 w-5" />
                </div>

                <h2 className="text-[23px] font-bold tracking-tight text-[#06284d]">
                  Verify your email
                </h2>

                <p className="mt-1 text-xs text-[#7c766b]">
                  Enter the 6-digit OTP sent to
                </p>

                <p className="mt-1 text-xs font-semibold text-[#06284d]">
                  {email}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="otp"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-[#4b5563]"
                  >
                    OTP
                  </label>

                  <div className="flex justify-center gap-2">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <input
                        key={index}
                        ref={(element) => {
                          otpRefs.current[index] = element;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={otp[index] || ""}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");

                          if (!value) return;

                          const newOtp = otp.split("");
                          newOtp[index] = value;

                          const updatedOtp = newOtp.join("").slice(0, 6);

                          setOtp(updatedOtp);

                          if (index < 5) {
                            otpRefs.current[index + 1]?.focus();
                          }
                        }}
                        onKeyDown={(e) => {
                          if (
                            e.key === "Backspace" &&
                            !otp[index] &&
                            index > 0
                          ) {
                            otpRefs.current[index - 1]?.focus();
                          }
                        }}
                        className="h-12 w-11 border border-[#d8d1c3] bg-[#fffefa] text-center text-lg font-bold text-[#06284d] outline-none transition focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 bg-[#06284d] py-3 text-xs font-bold text-white transition hover:bg-[#041d38] disabled:opacity-60"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </form>

              <div className="mt-4 pt-2 text-center">
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="text-[10px] font-semibold text-[#06284d] hover:underline"
                >
                  Back to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default VerifyOTP;
