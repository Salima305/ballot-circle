import { useState } from "react";
import { FiShield, FiUser, FiBookOpen } from "react-icons/fi";
import { FaGraduationCap } from "react-icons/fa";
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
      console.log("LOGIN RESPONSE:", response.data);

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
      console.log("LOGIN ERROR:", error);
      console.log("STATUS:", error.response?.status);
      console.log("ERROR DATA:", error.response?.data);

      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f4eb] text-[#06284d]">
      <header className="border-b border-[#ddd6c7] bg-[#fbfaf6]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#06284d] text-xs font-bold text-white">
              B
            </div>

            <div>
              <h1 className="text-sm font-bold leading-none text-[#06284d]">
                BallotCircle
              </h1>

              <p className="mt-1 text-[9px] uppercase tracking-wide text-[#8a8478]">
                Campus Election Services
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="relative min-h-[calc(100vh-125px)] overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0px, transparent 39px, #e7e1d5 40px)",
            }}
          />

          <div className="absolute bottom-0 left-[8%] top-0 border-l border-[#e8b6b6] opacity-50" />

          <span className="absolute left-[5%] top-[15%] h-2 w-2 rounded-full bg-[#d8d1c2]" />
          <span className="absolute left-[13%] top-[32%] h-1.5 w-1.5 rounded-full bg-[#d8d1c2]" />
          <span className="absolute right-[12%] top-[18%] h-2 w-2 rounded-full bg-[#d8d1c2]" />
          <span className="absolute right-[7%] bottom-[25%] h-1.5 w-1.5 rounded-full bg-[#d8d1c2]" />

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
        </div>

        <div className="relative flex min-h-[calc(100vh-125px)] items-center justify-center px-4 py-10">
          <div className="w-full max-w-[390px]">
            <div className="relative border border-[#ded7c9] bg-[#fffdf8] px-7 py-8 shadow-[0_8px_30px_rgba(6,40,77,0.10)]">
              <div className="absolute left-1/2 top-0 h-[4px] w-14 -translate-x-1/2 rounded-b-full bg-[#f5b51b]" />

              <div className="text-center">
                <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-[#f1dfb0] bg-[#fff8df] text-[#a56a00]">
                  <FiShield className="h-5 w-5" />
                </div>

                <div className="mb-3 inline-flex items-center rounded-full bg-[#fff0c2] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#8a5a00]">
                  Official Access
                </div>

                <h2 className="text-[23px] font-bold tracking-tight text-[#06284d]">
                  Welcome back
                </h2>

                <p className="mt-1 text-xs text-[#7c766b]">
                  Sign in to your school election account
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 border border-[#ddd6c7] bg-[#f5f2ea] p-1">
                <button
                  type="button"
                  onClick={() => setLoginType("student")}
                  className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold transition ${
                    loginType === "student"
                      ? "bg-white text-[#06284d] shadow-sm"
                      : "text-[#8a8478] hover:text-[#06284d]"
                  }`}
                >
                  <FaGraduationCap className="h-3.5 w-3.5" />
                  Student
                </button>

                <button
                  type="button"
                  onClick={() => setLoginType("teacher")}
                  className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold transition ${
                    loginType === "teacher"
                      ? "bg-white text-[#06284d] shadow-sm"
                      : "text-[#8a8478] hover:text-[#06284d]"
                  }`}
                >
                  <FiUser className="h-3.5 w-3.5" />
                  Teacher
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-[#4b5563]"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <FiBookOpen className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a09a8e]" />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="w-full border border-[#d8d1c3] bg-[#fffefa] py-2.5 pl-9 pr-3 text-xs text-[#374151] outline-none transition placeholder:text-[#aaa398] focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-[#4b5563]"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <FiShield className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a09a8e]" />

                    <input
                      id="password"
                      name="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full border border-[#d8d1c3] bg-[#fffefa] py-2.5 pl-9 pr-3 text-xs text-[#374151] outline-none transition placeholder:text-[#aaa398] focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    className="text-[10px] font-semibold text-[#a56a00] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 bg-[#06284d] py-3 text-xs font-bold text-white transition hover:bg-[#041d38]"
                >
                  Sign in
                  <span>→</span>
                </button>
              </form>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#ddd6c7]" />

                <span className="text-[9px] font-semibold uppercase tracking-wide text-[#a09a8e]">
                  Or continue with
                </span>

                <div className="h-px flex-1 bg-[#ddd6c7]" />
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
              <div className="mt-4  pt-2 text-center">
                <p className="text-[10px] text-[#7c766b]">
                  First time here?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/student/activate")}
                    className="font-bold text-[#06284d] hover:underline"
                  >
                    Activate your student account
                  </button>
                </p>

                <p className="mt-2 text-[10px] text-[#7c766b]">
                  Are you a teacher?
                  <button
                    type="button"
                    onClick={() => navigate("/register")}
                    className="font-bold text-[#06284d] hover:underline"
                  >
                    Create a teacher account
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#ddd6c7] bg-[#fbfaf6] py-3 text-center text-[9px] text-[#8a8478]">
        <span>BallotCircle</span>
        <span className="mx-2">•</span>
      </footer>
    </div>
  );
}

export default Login;
