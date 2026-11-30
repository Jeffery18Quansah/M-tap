"use client";

import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

interface StatTileInterface {
  label: string;
  value: string;
  note?: string;
  // The yellow, larger tile used for the headline number.
  isHero?: boolean;
}

// One stat, used on Live and Reports. When the value changes the new number slides in.
// On phones the smaller tiles become slim rows (label left, value right),
// so they fit any amount and don't push the content below too far down.
export default function StatTile({ label, value, note, isHero = false }: StatTileInterface) {
  return (
    <div
      className={cn(
        "flex justify-between rounded-[1.75rem]",
        isHero
          ? "flex-col gap-4 bg-primary p-5 text-primary-foreground sm:p-6"
          : "items-center gap-4 border bg-card px-5 py-3.5 sm:flex-col sm:items-stretch sm:p-6",
      )}
    >
      <p className={cn("text-sm font-medium", isHero ? "text-black/65" : "text-muted-foreground")}>{label}</p>
      <div className={cn(!isHero && "text-right sm:text-left")}>
        <div className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={value}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "font-heading font-extrabold tracking-tight whitespace-nowrap tabular-nums",
                isHero ? "text-4xl" : "text-xl sm:text-3xl",
              )}
            >
              {value}
            </motion.p>
          </AnimatePresence>
        </div>
        {note && (
          <p className={cn("mt-1 text-sm", isHero ? "text-black/65" : "hidden text-muted-foreground sm:block")}>
            {note}
          </p>
        )}
      </div>
    </div>
  );
}
