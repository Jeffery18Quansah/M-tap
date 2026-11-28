import { useSyncExternalStore } from "react";

// True while the CSS media query matches, e.g. useMediaQuery("(min-width: 1024px)").
// useSyncExternalStore keeps it in step with window resizes without an effect.
export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);

      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
