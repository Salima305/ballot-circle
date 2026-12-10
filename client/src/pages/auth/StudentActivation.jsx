import { useState } from "react";
import { toast } from "react-toastify";
import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import {
  authButtonClass,
  authLabelClass,
  authLinkClass,
} from "../../layouts/authStyles";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../../api/api";

function StudentActivation() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Invalid or missing activation link.");
      return;
    }

    if (!password || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    try {
      setLoading(true);
      const response = await api.post("/students/activate", {
        token,
        password,
        confirmPassword,
      });
      toast.success(
        response.data.message || "Student account activated successfully.",
      );
      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to activate student account.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout
      title="Activate your account"
      subtitle="Create a password for your student account."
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
          <label htmlFor="password" className={authLabelClass}>
            Password
          </label>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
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
            placeholder="Repeat your password"
            autoComplete="new-password"
          />
        </div>

        <button type="submit" disabled={loading} className={authButtonClass}>
          {loading ? "Activating..." : "Activate account"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default StudentActivation;
