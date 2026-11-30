import { useEffect, useState } from "react";

// The current time, refreshed every `intervalMs`. Used so labels like "Last seen 12 s ago"
// and Online/Offline (worked out from the last heartbeat) keep updating on their own.
export const useNow = (intervalMs = 15_000) => {
  // state
  const [now, setNow] = useState(() => Date.now());

  // effect
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);

    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return now;
};
