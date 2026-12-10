import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";
import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import {
  authButtonClass,
  authLabelClass,
  authLinkClass,
} from "../../layouts/authStyles";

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
      return;
    }

    if (!passwordRegex.test(newPassword)) {
      toast.error(
        "Password must be at least 8 characters and contain one uppercase letter and one number.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    try {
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
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a password you have not used here before."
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
          <label htmlFor="newPassword" className={authLabelClass}>
            New password
          </label>
          <PasswordInput
            id="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Create a new password"
            autoComplete="new-password"
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className={authLabelClass}>
            Confirm password
          </label>
          <PasswordInput
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your new password"
            autoComplete="new-password"
          />
        </div>

        <p className="text-xs text-gray-500">
          At least 8 characters, with one uppercase letter and one number.
        </p>

        <button type="submit" className={authButtonClass}>
          Reset password
        </button>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
