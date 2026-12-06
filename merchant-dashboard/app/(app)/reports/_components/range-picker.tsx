"use client";

import { motion } from "motion/react";

import { rangePresetLabels, toDateKey, type RangePreset } from "@/lib/date-range";
import { Field, FieldLabel } from "@/components/ui/field";
import type { DateRangeModel } from "@/models/report";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const presets = Object.keys(rangePresetLabels) as RangePreset[];

interface RangePickerInterface {
  preset: RangePreset | "custom";
  range: DateRangeModel;
  today: Date;
  problem: string | null;
  onPresetChange: (preset: RangePreset) => void;
  onRangeChange: (range: DateRangeModel) => void;
}

// Quick presets on top, exact From/To dates below. Editing a date switches to a custom range.
export default function RangePicker({ preset, range, today, problem, onPresetChange, onRangeChange }: RangePickerInterface) {
  // variables
  const maxDate = toDateKey(today);

  return (
    <section aria-label="Date range" className="flex flex-col gap-5 rounded-[1.75rem] border bg-card p-5 sm:p-6">
      {/* Phone: a 2×2 grid. Larger screens: one row. */}
      <div
        role="radiogroup"
        aria-label="Quick ranges"
        className="grid grid-cols-2 gap-1 rounded-3xl bg-muted p-1 sm:flex sm:self-start sm:rounded-full"
      >
        {presets.map((option) => {
          const isSelected = option === preset;

          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onPresetChange(option)}
              className={cn(
                "relative h-10 rounded-full px-4 text-sm font-medium sm:h-9 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                isSelected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId="range-preset-indicator"
                  className="absolute inset-0 rounded-full bg-card shadow-sm"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <span className="relative">{rangePresetLabels[option]}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:max-w-md sm:grid-cols-2 [&>*]:min-w-0">
        <Field data-invalid={Boolean(problem)}>
          <FieldLabel htmlFor="range-from">From</FieldLabel>
          <Input
            id="range-from"
            type="date"
            max={maxDate}
            value={range.from}
            aria-invalid={Boolean(problem)}
            onChange={(event) => onRangeChange({ ...range, from: event.target.value })}
            className="h-12 rounded-2xl px-4 text-base"
          />
        </Field>
        <Field data-invalid={Boolean(problem)}>
          <FieldLabel htmlFor="range-to">To</FieldLabel>
          <Input
            id="range-to"
            type="date"
            max={maxDate}
            value={range.to}
            aria-invalid={Boolean(problem)}
            onChange={(event) => onRangeChange({ ...range, to: event.target.value })}
            className="h-12 rounded-2xl px-4 text-base"
          />
        </Field>
      </div>

      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
    </section>
  );
}
