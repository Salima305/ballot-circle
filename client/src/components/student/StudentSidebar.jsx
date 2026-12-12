import { useDispatch } from "react-redux";
import { logout } from "../../features/auth/authSlice";
import api from "../../api/api";
import { announceLogout } from "../../utils/authSync";
import {
  FiGrid,
  FiList,
  FiUserCheck,
  FiUsers,
  FiBell,
  FiUser,
  FiLogOut,
  FiCheckCircle,
} from "react-icons/fi";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import LogoutConfirmModal from "../LogoutConfirmModal";

function StudentSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("LOGOUT ERROR:", error);
    } finally {
      setLoggingOut(false);
      setShowLogoutModal(false);
      dispatch(logout());
      announceLogout();
      navigate("/login");
    }
  };
  const menuItems = [
    {
      label: "Dashboard",
      icon: FiGrid,
      path: "/student/dashboard",
    },
    {
      label: "Elections",
      icon: FiList,
      path: "/student/elections",
    },

    {
      label: "My Candidacy",
      icon: FiUserCheck,
      path: "/student/candidacy",
    },
    {
      label: "Support Requests",
      icon: FiUsers,
      path: "/student/support-requests",
    },
    {
      label: "Announcements",
      icon: FiBell,
      path: "/student/announcements",
    },
  ];

  const profileActive = location.pathname === "/student/profile";

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-[#06284d] text-[#f7f3e8]">
      <div className="border-b border-white/15 px-6 py-5">
        <h1 className="text-xl font-bold text-white">BallotCircle</h1>

        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-[#f59e0b]">
          Student Portal
        </p>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-6">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.path === "/student/dashboard"
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#f59e0b] text-[#06284d]"
                    : "text-[#f7f3e8] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-white/15 px-3 py-4">
        <button
          type="button"
          onClick={() => navigate("/student/profile")}
          className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
            profileActive
              ? "bg-[#f59e0b] text-[#06284d]"
              : "text-[#f7f3e8] hover:bg-white/10 hover:text-white"
          }`}
        >
          <FiUser size={18} />
          <span>Profile</span>
        </button>

        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-300 transition hover:bg-red-500/15 hover:text-red-200"
        >
          <FiLogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
      <LogoutConfirmModal
        open={showLogoutModal}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
        loggingOut={loggingOut}
      />
    </aside>
  );
}

export default StudentSidebar;
