"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, Nfc } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

import { appLinks } from "@/lib/app-links";

import { easeOut } from "./marketing-motion";

// On phones, once the hero's buttons have scrolled away, keep the main action within thumb reach.
export function MobileCta() {
  // state
  const [isVisible, setIsVisible] = useState(false);

  // hooks
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => {
    const nearBottom = value + window.innerHeight > document.documentElement.scrollHeight - 700;
    setIsVisible(value > 640 && !nearBottom);
  });

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: "120%" }}
          animate={{ y: 0 }}
          exit={{ y: "120%" }}
          transition={{ duration: 0.35, ease: easeOut }}
          className="fixed inset-x-3 bottom-3 z-40 sm:hidden"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <Link
            href={appLinks.activate}
            className="group relative flex h-16 items-center gap-3 overflow-hidden rounded-full bg-brand-yellow p-2 text-black shadow-[0_14px_32px_-10px_rgba(0,0,0,0.45)] ring-1 ring-black/10 transition-transform active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
          >
            {/* The card's tap waves, pulsing gently. */}
            <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-black text-brand-yellow">
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-black"
                animate={{ scale: [1, 1.35], opacity: [0.35, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                aria-hidden="true"
              />
              <Nfc className="size-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="text-[15px] font-semibold">Activate your card</span>
              <span className="text-xs text-black/65">Link it to your MoMo in 2 minutes</span>
            </span>
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/70 transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="size-5" aria-hidden="true" />
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
