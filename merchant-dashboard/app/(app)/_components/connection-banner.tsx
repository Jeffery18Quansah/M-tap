"use client";

import { AnimatePresence, motion } from "motion/react";
import { CircleNotchIcon } from "@phosphor-icons/react";

import type { StreamStatus } from "@/models/tap";

interface ConnectionBannerInterface {
  status: StreamStatus;
}

// The spec asks for a persistent "Connection Lost — Reconnecting..." alert while the live feed is down.
export default function ConnectionBanner({ status }: ConnectionBannerInterface) {
  return (
    <AnimatePresence initial={false}>
      {status === "reconnecting" && (
        <motion.div
          role="alert"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="sticky top-0 z-30 overflow-hidden bg-warning-soft"
        >
          <p className="flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-foreground">
            <CircleNotchIcon size={18} className="animate-spin text-warning" aria-hidden="true" />
            Connection lost. Reconnecting… New taps will appear when you&apos;re back online.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
