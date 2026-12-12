import {
  FiGrid,
  FiList,
  FiUsers,
  FiUserCheck,
  FiBell,
  FiUser,
  FiLogOut,
  FiMonitor,
} from "react-icons/fi";
import { useSelector } from "react-redux";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import LogoutConfirmModal from "../LogoutConfirmModal";
import { useDispatch } from "react-redux";
import { logout } from "../../features/auth/authSlice";
import api from "../../api/api";
import { announceLogout } from "../../utils/authSync";

function TeacherSidebar() {
  const user = useSelector((state) => state.auth.user);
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
      path: "/teacher/dashboard",
    },
    {
      label: "Elections",
      icon: FiList,
      path: "/teacher/elections",
    },
    {
      label: "Students",
      icon: FiUsers,
      path: "/teacher/students",
    },
    {
      label: "Nominees",
      icon: FiUserCheck,
      path: "/teacher/nominees",
    },
    {
      label: "Announcements",
      icon: FiBell,
      path: "/teacher/announcements",
    },
  ];
  const profileActive = location.pathname === "/teacher/profile";
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col print:hidden bg-[#06284d] text-[#f7f3e8]">
      <div className="border-b border-white/15 px-5 py-5">
        <h1 className="text-lg font-bold text-white">BallotCircle</h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-[#f59e0b]">
          Teacher Portal
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === "/teacher/dashboard"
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

        <div className="mt-6 border-t border-white/15 pt-4">
          <button
            type="button"
            onClick={() => window.open("/kiosk", "_blank", "noopener")}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-[#f7f3e8] transition hover:bg-white/10 hover:text-white"
          >
            <FiMonitor size={18} />
            <span>Open Voting Kiosk</span>
          </button>
        </div>
      </nav>
      <div className="mt-auto border-t border-white/15 px-3 py-4">
        <button
          type="button"
          onClick={() => navigate("/teacher/profile")}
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

export default TeacherSidebar;
