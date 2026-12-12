import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { refreshSession } from "../api/api";

import { logout, setCredentials } from "../features/auth/authSlice";
import { listenForLogout } from "../utils/authSync";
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

  // Another tab logged out: clear this tab too. The route guards then send
  // it to /login on their own.
  useEffect(() => listenForLogout(() => dispatch(logout())), [dispatch]);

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
