// Kiosk lock for ONE browser tab.
// sessionStorage belongs to a single tab: it survives a reload of that tab,
// but other tabs (like the teacher's own dashboard tab) never see it.
// While the flag is set, every teacher page in this tab sends you back to
// /kiosk, until the teacher unlocks it with their password.
const KEY = "ballotcircle:kioskLocked";

export const lockKiosk = () => {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // storage blocked: the kiosk still works, just without the lock
  }
};

export const unlockKiosk = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};

export const isKioskLocked = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};
