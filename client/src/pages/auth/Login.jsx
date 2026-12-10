import { useState } from "react";
import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/auth/PasswordInput";
import {
  authButtonClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
} from "../../layouts/authStyles";
import api from "../../api/api";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { GoogleLogin } from "@react-oauth/google";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loginType, setLoginType] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      if (!credentialResponse.credential) {
        throw new Error("Google credential was not received");
      }
      const endpoint =
        loginType === "student"
          ? "/auth/student/google"
          : "/auth/teacher/google";
      const response = await api.post(endpoint, {
        credential: credentialResponse.credential,
      });
      const user =
        loginType === "student"
          ? response.data.data.student
          : response.data.data.teacher;

      dispatch(
        setCredentials({
          user,
          accessToken: response.data.data.accessToken,
        }),
      );
      if (user.role === "Student") {
        navigate("/student/dashboard");
      } else if (user.role === "Teacher") {
        navigate("/teacher/dashboard");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || "Google login failed",
      );
    }
  };

  const handleGoogleError = () => {
    toast.error("Google sign-in failed. Please try again.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let response;

      if (loginType === "student") {
        response = await api.post("/auth/student/login", {
          email,
          password,
        });
      } else {
        response = await api.post("/auth/teacher/login", {
          email,
          password,
        });
      }

      const user =
        loginType === "student"
          ? response.data.data.student
          : response.data.data.teacher;
      dispatch(
        setCredentials({
          user,
          accessToken: response.data.data.accessToken,
        }),
      );
      if (user.role === "Student") {
        navigate("/student/dashboard");
      } else if (user.role === "Teacher") {
        navigate("/teacher/dashboard");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  const roleButtonClass = (role) =>
    `rounded-md py-2 text-sm font-semibold transition ${
      loginType === role
        ? "bg-white text-[#06284d] shadow-sm"
        : "text-gray-500 hover:text-[#06284d]"
    }`;

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Use your school election account."
      footer={
        <>
          <p>
            First time here?{" "}
            <button
              type="button"
              onClick={() => navigate("/student/activate")}
              className={authLinkClass}
            >
              Activate your student account
            </button>
          </p>
          <p>
            Are you a teacher?{" "}
            <button
              type="button"
              onClick={() => navigate("/register")}
              className={authLinkClass}
            >
              Create a teacher account
            </button>
          </p>
        </>
      }
    >
      <div
        role="group"
        aria-label="Sign in as"
        className="grid grid-cols-2 gap-1 rounded-lg border border-[#e5dccb] bg-[#f7f3e8] p-1"
      >
        <button
          type="button"
          onClick={() => setLoginType("student")}
          aria-pressed={loginType === "student"}
          className={roleButtonClass("student")}
        >
          Student
        </button>
        <button
          type="button"
          onClick={() => setLoginType("teacher")}
          aria-pressed={loginType === "teacher"}
          className={roleButtonClass("teacher")}
        >
          Teacher
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-semibold text-[#06284d]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="text-sm font-semibold text-[#a56a00] hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
        </div>

        <button type="submit" className={authButtonClass}>
          Sign in
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#e5dccb]" />
        <span className="text-xs text-gray-500">or</span>
        <div className="h-px flex-1 bg-[#e5dccb]" />
      </div>

      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          text="continue_with"
          shape="rectangular"
          width="330"
        />
      </div>
    </AuthLayout>
  );
}

export default Login;
