import { useState } from "react";
import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import {
  authButtonClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
} from "../../layouts/authStyles";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";

const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

function TeacherRegister() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    if (!password) {
      toast.error("Please enter a password.");
      return;
    }

    if (!passwordRegex.test(password)) {
      toast.error(
        "Password must be at least 8 characters and contain one uppercase letter and one number.",
      );
      return;
    }

    if (!confirmPassword) {
      toast.error("Please confirm your password.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/teacher/register", {
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });

      toast.success(
        response.data.message || "Teacher account created successfully.",
      );
      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to create teacher account.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout
      wide
      title="Create your account"
      subtitle="Register as the teacher who runs BallotCircle elections."
      footer={
        <p>
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className={authLinkClass}
          >
            Sign in
          </button>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={authLabelClass}>
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              className={authInputClass}
            />
          </div>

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
        </div>

        <p className="text-xs text-gray-500">
          At least 8 characters, with one uppercase letter and one number.
        </p>

        <button type="submit" disabled={loading} className={authButtonClass}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default TeacherRegister;
