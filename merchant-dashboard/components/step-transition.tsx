"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

interface StepTransitionInterface {
  stepKey: string;
  children: ReactNode;
}

// Slides the old step out and the new one in, for multi-step flows like sign in.
export default function StepTransition({ stepKey, children }: StepTransitionInterface) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={stepKey}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
