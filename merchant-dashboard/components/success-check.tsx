"use client";

import { motion } from "motion/react";

// The circle pops in, then the tick draws itself. Used on activation and payment success.
export default function SuccessCheck() {
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="flex size-24 items-center justify-center rounded-full bg-success-soft text-success"
    >
      <svg viewBox="0 0 24 24" className="size-12" fill="none" aria-hidden="true">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.2, duration: 0.4, ease: "easeOut" }}
        />
      </svg>
    </motion.div>
  );
}
