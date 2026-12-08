import { useState } from "react";
import { FiBookOpen, FiShield, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";

const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

function TeacherRegister() {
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
                  Create your account
                </h2>

                <p className="mt-1 text-xs text-[#7c766b]">
                  Register as a teacher
                </p>
              </div>
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-[#4b5563]"
                  >
                    Full Name
                  </label>

                  <div className="relative">
                    <FiUser className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a09a8e]" />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full border border-[#d8d1c3] bg-[#fffefa] py-2.5 pl-9 pr-3 text-xs text-[#374151] outline-none transition placeholder:text-[#aaa398] focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                    />
                  </div>
                </div>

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
                      placeholder="Confirm your password"
                      className="w-full border border-[#d8d1c3] bg-[#fffefa] py-2.5 pl-9 pr-3 text-xs text-[#374151] outline-none transition placeholder:text-[#aaa398] focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 bg-[#06284d] py-3 text-xs font-bold text-white transition hover:bg-[#041d38]"
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </button>
              </form>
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

export default TeacherRegister;
