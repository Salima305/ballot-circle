// Tells the other open tabs of this app that the user logged out.
// All tabs share ONE refresh-token cookie, so after a logout in one tab the
// others are signed out on the server too; this makes them show it at once.
// BroadcastChannel sends a message to every tab of this site in this browser
// (not to the tab that sent it).
const CHANNEL_NAME = "ballotcircle-auth";

const openChannel = () => {
  try {
    return typeof BroadcastChannel === "undefined"
      ? null
      : new BroadcastChannel(CHANNEL_NAME);
  } catch {
    return null;
  }
};

export const announceLogout = () => {
  const channel = openChannel();
  if (!channel) return;
  channel.postMessage({ type: "logout" });
  channel.close();
};

// Calls onLogout when another tab logs out. Returns a function that stops
// listening (used as a useEffect cleanup).
export const listenForLogout = (onLogout) => {
  const channel = openChannel();
  if (!channel) return () => {};

  channel.onmessage = (event) => {
    if (event.data?.type === "logout") onLogout();
  };

  return () => channel.close();
};
