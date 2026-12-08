import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function GuestRoute({ children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (isAuthenticated) {
    if (user?.role === "Teacher") {
      return <Navigate to="/teacher/dashboard" />;
    }

    if (user?.role === "Student") {
      return <Navigate to="/student/dashboard" />;
    }
  }

  return children;
}

export default GuestRoute;
