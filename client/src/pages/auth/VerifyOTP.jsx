import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";
import AuthLayout from "../../layouts/AuthLayout";
import {
  authButtonClass,
  authLabelClass,
  authLinkClass,
} from "../../layouts/authStyles";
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
    <AuthLayout
      title="Check your email"
      subtitle={
        <>
          Enter the 6-digit code sent to{" "}
          <span className="font-semibold text-[#06284d]">{email}</span>
        </>
      }
      footer={
        <button
          type="button"
          onClick={() => navigate("/login")}
          className={authLinkClass}
        >
          Back to login
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="otp-0" className={authLabelClass}>
            Verification code
          </label>
          <div className="flex justify-between gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                ref={(element) => {
                  otpRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${index + 1}`}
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
                  if (e.key === "Backspace" && !otp[index] && index > 0) {
                    otpRefs.current[index - 1]?.focus();
                  }
                }}
                className="h-12 w-full rounded-lg border border-[#d8d1c3] bg-white text-center text-lg font-bold text-[#06284d] outline-none transition focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/15"
              />
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading} className={authButtonClass}>
          {loading ? "Verifying..." : "Verify code"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default VerifyOTP;
