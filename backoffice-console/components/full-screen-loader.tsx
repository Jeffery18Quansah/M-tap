"use client";

import { motion } from "motion/react";

import Logo from "./logo";

export default function FullScreenLoader() {
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center" aria-busy="true">
      <motion.div
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Logo className="h-12" />
      </motion.div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
