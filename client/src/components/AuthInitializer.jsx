import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { refreshSession } from "../api/api";

import { setCredentials } from "../features/auth/authSlice";
function AuthInitializer({ children }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        // Shared with api.js, so React StrictMode's double effect in
        // development makes one refresh request, not two.
        const response = await refreshSession();
        const { accessToken, user } = response.data.data;

        dispatch(
          setCredentials({
            accessToken,
            user,
          }),
        );
      } catch {
        // No active session: the route guards send the user to /login.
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
