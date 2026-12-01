"use client";

import { MotionConfig, motion } from "motion/react";
import type { ReactNode } from "react";

export const easeOut = [0.22, 1, 0.36, 1] as const;

// Turns off movement for people who ask their device for reduced motion (fades still play).
export function MarketingMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface RevealInterface {
  children: ReactNode;
  delay?: number;
  className?: string;
  // How far it rises, in px.
  distance?: number;
}

// Fades and lifts content in the first time it scrolls into view.
export function Reveal({ children, delay = 0, className, distance = 28 }: RevealInterface) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}
