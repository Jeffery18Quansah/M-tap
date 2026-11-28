"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

interface MotionProviderInterface {
  children: ReactNode;
}

// "user" turns animations off for people who enable Reduce Motion on their device.
export default function MotionProvider({ children }: MotionProviderInterface) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
