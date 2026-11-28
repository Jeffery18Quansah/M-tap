"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface FadeInInterface {
  children: ReactNode;
  // Seconds to wait, so sections on a page can appear one after another.
  delay?: number;
  className?: string;
}

export default function FadeIn({ children, delay = 0, className }: FadeInInterface) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
