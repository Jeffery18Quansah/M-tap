"use client";

import { AnimatePresence, motion } from "motion/react";

import { settlementStateDisplay } from "@/lib/status";
import StatusText from "@/components/status-text";
import type { TapModel } from "@/models/tap";
import { formatPesewas } from "@/lib/money";
import { formatDayAndTime, formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

// Phone: amount + details on the left, status on the right.
// Wider screens: one column per field, like a table.
export const tapGridClasses =
  "grid grid-cols-[1fr_auto] items-center gap-x-4 md:grid-cols-[1.1fr_1fr_1fr_0.9fr_1.4fr_6rem]";

interface TapRowInterface {
  tap: TapModel;
  // True for taps that arrived while the page was open; they slide in with a yellow glow.
  isNew?: boolean;
  // Show the day as well as the time (for lists that span several days, like Reports).
  showDate?: boolean;
}

export default function TapRow({ tap, isNew = false, showDate = false }: TapRowInterface) {
  // variables
  const isFailed = tap.settlement_state === "DECLINED" || tap.settlement_state === "TIMEOUT";
  const time = showDate ? formatDayAndTime(tap.created_at) : formatTime(tap.created_at);

  return (
    <motion.li
      layout
      initial={isNew ? { opacity: 0, y: -12 } : false}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(tapGridClasses, "relative rounded-2xl px-3 py-3")}
    >
      {/* Yellow glow that fades out over a few seconds, so new taps catch the eye. */}
      {isNew && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl bg-accent"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 3, delay: 0.4, ease: "easeOut" }}
        />
      )}

      <div className="relative min-w-0">
        <p className={cn("font-heading text-lg font-bold tabular-nums", isFailed && "text-muted-foreground line-through")}>
          {formatPesewas(tap.amount_pesewas)}
        </p>
        <p className="truncate text-sm text-muted-foreground md:hidden">
          {time} · {tap.terminal_id} · {tap.network}
        </p>
      </div>

      <p className="relative hidden text-sm text-muted-foreground tabular-nums md:block">{time}</p>
      <p className="relative hidden text-sm md:block">{tap.terminal_id}</p>
      <p className="relative hidden text-sm text-muted-foreground md:block">{tap.network}</p>
      <p className="relative hidden truncate font-mono text-xs text-muted-foreground md:block">{tap.reference}</p>

      {/* The status text swaps with a quick fade when a pending tap settles. */}
      <div className="relative flex justify-end">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={tap.settlement_state}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <StatusText status={settlementStateDisplay[tap.settlement_state]} />
          </motion.span>
        </AnimatePresence>
      </div>
    </motion.li>
  );
}
