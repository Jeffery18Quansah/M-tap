"use client";

import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils/cn";

// Runs in <head> before the page paints, so a saved or system dark theme never flashes light first.
export const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark")}catch(e){}})()`;

// Switches between light and dark and remembers the choice. The icon comes from the "dark" class
// through CSS, so the server and the browser render the same button.
export function ThemeToggle({ className }: { className?: string }) {
  // functions
  const toggle = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Private browsing can block storage; the switch still works for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-black transition-colors hover:border-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none",
        className,
      )}
    >
      <Moon className="size-5 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-5 dark:block" aria-hidden="true" />
    </button>
  );
}
