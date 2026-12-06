"use client";

import { ChevronDown, Store, Wallet } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { appLinks } from "@/lib/app-links";

const destinations = [
  { href: appLinks.wallet, label: "M-Tap Wallet", detail: "For customers", Icon: Wallet },
  { href: appLinks.merchant, label: "Merchant dashboard", detail: "For shops", Icon: Store },
];

// One "Sign in" button for both apps, so the header has a single quiet link instead of two.
export function SignInMenu() {
  // state
  const [isOpen, setIsOpen] = useState(false);

  // refs
  const rootRef = useRef<HTMLDivElement>(null);

  // effect
  // Close on a click outside or on Escape.
  useEffect(() => {
    if (!isOpen) return;

    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="sign-in-menu"
        className="inline-flex min-h-11 items-center gap-1 rounded-full px-4 text-sm font-medium text-neutral-700 transition-colors hover:text-black focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
      >
        Sign in
        <ChevronDown className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {isOpen && (
        <ul
          id="sign-in-menu"
          className="absolute right-0 mt-2 w-64 rounded-2xl border border-border-default bg-white p-1.5 shadow-floating"
        >
          {destinations.map(({ href, label, detail, Icon }) => (
            <li key={label}>
              <a
                href={href}
                className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-brand-sky text-black">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-black">{label}</span>
                  <span className="block text-xs text-neutral-500">{detail}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
