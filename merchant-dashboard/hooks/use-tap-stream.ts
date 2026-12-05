import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { StreamStatus, TapModel } from "@/models/tap";

import { subscribeToTapStreamService } from "@/services/merchant";

import { summaryQueryKey, todaysTapsQueryKey } from "./use-merchant";
import { sessionQueryKey } from "./use-session";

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
// - after reconnecting, re-fetches today's taps and totals so nothing missed while away is lost.
export const useTapStream = (): StreamStatus => {
  // state
  const [streamStatus, setStreamStatus] = useState<StreamStatus>("connecting");

  // hooks
  const queryClient = useQueryClient();
  const isOnline = useIsOnline();
  const hasConnectedBefore = useRef(false);
  const wasDown = useRef(false);

  // effect
  useEffect(() => {
    if (!isOnline) {
      wasDown.current = hasConnectedBefore.current;
      return;
    }

    return subscribeToTapStreamService({
      onOpen: () => {
        setStreamStatus("live");

        if (hasConnectedBefore.current) {
          queryClient.invalidateQueries({ queryKey: todaysTapsQueryKey });
          queryClient.invalidateQueries({ queryKey: summaryQueryKey });
          if (wasDown.current) toast.success("Back online. Caught up on any taps you missed.");
        }
        hasConnectedBefore.current = true;
        wasDown.current = false;
      },
      onDown: () => {
        setStreamStatus("reconnecting");
        wasDown.current = hasConnectedBefore.current;
      },
      onSessionExpired: () => {
        // AuthGuard sends them to sign in again.
        queryClient.setQueryData(sessionQueryKey, null);
      },
      onEvent: (event) => {
        // Add the tap if it's new, or replace it if its status changed.
        queryClient.setQueryData<TapModel[]>(todaysTapsQueryKey, (taps = []) =>
          taps.some((tap) => tap.id === event.tap.id)
            ? taps.map((tap) => (tap.id === event.tap.id ? event.tap : tap))
            : [event.tap, ...taps],
        );

        // A tap that just settled (or failed) changes the totals.
        if (event.type === "tap.updated") {
          queryClient.invalidateQueries({ queryKey: summaryQueryKey });
        }
      },
    });
  }, [isOnline, queryClient]);

  return isOnline ? streamStatus : "reconnecting";
};
