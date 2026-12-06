"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight } from "lucide-react";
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
            className="flex min-h-14 items-center justify-center gap-3 rounded-full bg-brand-yellow text-[15px] font-medium text-black shadow-[0_12px_30px_rgba(0,0,0,0.18)] focus-visible:ring-2 focus-visible:ring-black focus-visible:outline-none"
          >
            Activate your card
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
