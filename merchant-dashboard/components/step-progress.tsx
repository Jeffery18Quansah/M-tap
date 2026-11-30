"use client";

import { motion } from "motion/react";

const STAGES = 3;

interface StepProgressInterface {
  stage: 1 | 2 | 3;
}

// Three short bars that fill with yellow as you move through: find the card, confirm, done.
export default function StepProgress({ stage }: StepProgressInterface) {
  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={`Step ${stage} of ${STAGES}`}>
      {Array.from({ length: STAGES }, (_, index) => (
        <span key={index} className="h-1.5 w-8 overflow-hidden rounded-full bg-muted">
          <motion.span
            className="block h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: index < stage ? "100%" : "0%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </span>
      ))}
    </div>
  );
}
