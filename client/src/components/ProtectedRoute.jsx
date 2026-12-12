import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { isKioskLocked } from "../utils/kioskLock";

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/login" replace />;
  }

  // A locked kiosk tab may only show the kiosk.
  if (isKioskLocked() && location.pathname !== "/kiosk") {
    return <Navigate to="/kiosk" replace />;
  }

  return children;
}

export default ProtectedRoute;
