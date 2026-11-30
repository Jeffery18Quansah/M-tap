"use client";

import { motion } from "motion/react";

import { cn } from "@/lib/utils";

export type StreamFilterValue = "all" | "paid" | "pending" | "declined";

const options: { value: StreamFilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "declined", label: "Declined" },
];

interface StreamFilterInterface {
  value: StreamFilterValue;
  counts: Record<StreamFilterValue, number>;
  onChange: (value: StreamFilterValue) => void;
}

// A segmented control (the same style as the wallet's theme switcher): the highlight slides to the chosen filter.
export default function StreamFilter({ value, counts, onChange }: StreamFilterInterface) {
  return (
    <div role="radiogroup" aria-label="Filter taps" className="flex w-full rounded-full bg-muted p-1 sm:w-auto">
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:flex-none sm:px-4",
              isSelected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isSelected && (
              <motion.span
                layoutId="stream-filter-indicator"
                className="absolute inset-0 rounded-full bg-card shadow-sm"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative">{option.label}</span>
            <span className="relative text-muted-foreground tabular-nums">{counts[option.value]}</span>
          </button>
        );
      })}
    </div>
  );
}
