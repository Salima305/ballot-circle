import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import api from "../api/api";

import { setCredentials } from "../features/auth/authSlice";
function AuthInitializer({ children }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await api.post("/auth/refresh");
        const { accessToken, user } = response.data.data;

        dispatch(
          setCredentials({
            accessToken,
            user,
          }),
        );
      } catch (error) {
        console.log("No active session");
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [dispatch]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return children;
}

export default AuthInitializer;
