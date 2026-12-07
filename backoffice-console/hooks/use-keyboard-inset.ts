import { useEffect, useState } from "react";

export interface KeyboardInset {
  // How far the on-screen keyboard reaches up from the bottom of the layout viewport, in px.
  bottom: number;
  // Height of the part of the page still visible above the keyboard, in px.
  visibleHeight: number;
}

// Tracks the phone keyboard through window.visualViewport while `active`.
// iOS doesn't shrink the layout viewport for the keyboard: it pans the page instead,
// so a bottom-pinned sheet ends up behind the keyboard. Offsetting by this inset keeps it in view.
export function useKeyboardInset(active: boolean): KeyboardInset | null {
  const [inset, setInset] = useState<KeyboardInset | null>(null);

  useEffect(() => {
    const viewport = typeof window === "undefined" ? null : window.visualViewport;
    if (!active || !viewport) {
      setInset(null);
      return;
    }

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bottom = Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
        // Small gaps come from browser toolbars, not a keyboard.
        setInset(bottom > 80 ? { bottom, visibleHeight: Math.round(viewport.height) } : null);
      });
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);

    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [active]);

  return inset;
}
