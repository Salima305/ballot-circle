import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { isKioskLocked } from "../utils/kioskLock";

function GuestRoute({ children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (isAuthenticated) {
    if (user?.role === "Teacher") {
      return <Navigate to={isKioskLocked() ? "/kiosk" : "/teacher/dashboard"} />;
    }

    if (user?.role === "Student") {
      return <Navigate to="/student/dashboard" />;
    }
  }

  return children;
}

export default GuestRoute;
