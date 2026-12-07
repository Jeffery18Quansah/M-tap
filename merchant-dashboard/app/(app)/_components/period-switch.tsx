"use client";

import { motion } from "motion/react";

import { livePeriodLabels, type LivePeriod } from "@/lib/date-range";
import { cn } from "@/lib/utils";

const periods = Object.keys(livePeriodLabels) as LivePeriod[];

interface PeriodSwitchInterface {
  value: LivePeriod;
  onChange: (period: LivePeriod) => void;
}

// Today, yesterday, or the last 7 or 30 days, for the totals and chart on Live.
export default function PeriodSwitch({ value, onChange }: PeriodSwitchInterface) {
  return (
    <div
      role="radiogroup"
      aria-label="Show totals for"
      className="grid grid-cols-4 gap-1 rounded-full bg-muted p-1 sm:inline-flex sm:self-start"
    >
      {periods.map((option) => {
        const isSelected = option === value;

        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option)}
            className={cn(
              "relative h-9 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:px-4",
              isSelected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isSelected && (
              <motion.span
                layoutId="live-period-indicator"
                className="absolute inset-0 rounded-full bg-card shadow-sm"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative">{livePeriodLabels[option]}</span>
          </button>
        );
      })}
    </div>
  );
}
