import { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import AuthLayout from "../../layouts/AuthLayout";
import {
  authButtonClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
} from "../../layouts/authStyles";

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    try {
      setLoading(true);
      const response = await api.post("/auth/forgot-password", {
        email: email.trim(),
      });
      toast.success(response.data.message || "OTP sent successfully.");
      navigate("/verify-otp", {
        state: { email: email.trim() },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to process password reset request.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a 6-digit code."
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
          <label htmlFor="email" className={authLabelClass}>
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@school.com"
            autoComplete="email"
            className={authInputClass}
          />
        </div>

        <button type="submit" disabled={loading} className={authButtonClass}>
          {loading ? "Sending..." : "Send code"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;
