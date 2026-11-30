import { useEffect, useRef, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { StreamStatus, TapModel } from "@/models/tap";

import { subscribeToTapStreamService } from "@/services/merchant";

import { summaryQueryKey, todaysTapsQueryKey } from "./use-merchant";

// True while the browser has a network connection; updates on the "online"/"offline" events.
const useIsOnline = () =>
  useSyncExternalStore(
    (onChange) => {
      window.addEventListener("online", onChange);
      window.addEventListener("offline", onChange);

      return () => {
        window.removeEventListener("online", onChange);
        window.removeEventListener("offline", onChange);
      };
    },
    () => navigator.onLine,
    () => true,
  );

// Keeps the Live page up to date:
// - listens to the tap stream and puts new or updated taps straight into today's list,
// - stops listening while offline (the page shows "Connection lost — reconnecting…"),
// - after reconnecting, re-fetches today's taps and totals so nothing missed while offline is lost.
export const useTapStream = (): StreamStatus => {
  // hooks
  const queryClient = useQueryClient();
  const isOnline = useIsOnline();
  const hasConnectedBefore = useRef(false);

  // effect
  useEffect(() => {
    if (!isOnline) return;

    if (hasConnectedBefore.current) {
      queryClient.invalidateQueries({ queryKey: todaysTapsQueryKey });
      queryClient.invalidateQueries({ queryKey: summaryQueryKey });
      toast.success("Back online. Caught up on any taps you missed.");
    }
    hasConnectedBefore.current = true;

    return subscribeToTapStreamService((event) => {
      // Add the tap if it's new, or replace it if its status changed.
      queryClient.setQueryData<TapModel[]>(todaysTapsQueryKey, (taps = []) =>
        taps.some((tap) => tap.id === event.tap.id)
          ? taps.map((tap) => (tap.id === event.tap.id ? event.tap : tap))
          : [event.tap, ...taps],
      );

      // A tap that just settled changes the totals.
      if (event.type === "tap.updated") {
        queryClient.invalidateQueries({ queryKey: summaryQueryKey });
      }
    });
  }, [isOnline, queryClient]);

  return isOnline ? "live" : "reconnecting";
};
