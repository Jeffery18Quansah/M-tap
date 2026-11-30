"use client";

import { AnimatePresence } from "motion/react";
import { ReceiptIcon } from "@phosphor-icons/react";
import { useState } from "react";

import type { SettlementState, TapModel } from "@/models/tap";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import TapRow, { tapGridClasses } from "@/components/tap-row";
import { getErrorMessage } from "@/lib/api-error";
import { useTodaysTaps } from "@/hooks";
import { cn } from "@/lib/utils";

import StreamFilter, { type StreamFilterValue } from "./stream-filter";

// Which settlement states each filter shows. Timed-out charges count as declined.
const filterStates: Record<StreamFilterValue, SettlementState[] | null> = {
  all: null,
  paid: ["SETTLED"],
  pending: ["PENDING"],
  declined: ["DECLINED", "TIMEOUT"],
};

function countFor(taps: TapModel[], filter: StreamFilterValue): number {
  const states = filterStates[filter];

  return states ? taps.filter((tap) => states.includes(tap.settlement_state)).length : taps.length;
}

export default function TapStream() {
  // state
  const [filter, setFilter] = useState<StreamFilterValue>("all");
  // When the page opened. Taps created after this are "new" and get the arrival animation.
  const [openedAt] = useState(() => Date.now());

  // hooks
  const { data: taps, isPending, isError, error, refetch } = useTodaysTaps();

  // variables
  const states = filterStates[filter];
  const visibleTaps = taps && states ? taps.filter((tap) => states.includes(tap.settlement_state)) : (taps ?? []);
  const counts = taps
    ? {
        all: countFor(taps, "all"),
        paid: countFor(taps, "paid"),
        pending: countFor(taps, "pending"),
        declined: countFor(taps, "declined"),
      }
    : null;

  return (
    <section aria-labelledby="tap-stream-title">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="tap-stream-title" className="text-xl font-bold tracking-tight">
          Today&apos;s taps
        </h2>
        {counts && <StreamFilter value={filter} counts={counts} onChange={setFilter} />}
      </div>

      <div className="rounded-[1.75rem] border bg-card p-2 sm:p-3">
        {isPending && (
          <div className="flex flex-col gap-1 p-1" aria-busy="true" aria-label="Loading taps">
            {[0, 1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-14 rounded-2xl" />
            ))}
          </div>
        )}

        {isError && (
          <ErrorMessage description={getErrorMessage(error, "We couldn't load today's taps.")} onRetry={() => refetch()} />
        )}

        {taps && visibleTaps.length === 0 && (
          <StateMessage
            icon={<ReceiptIcon size={24} aria-hidden="true" />}
            title={filter === "all" ? "No taps yet today" : `No ${filter} taps today`}
            description={
              filter === "all" ? "Payments will appear here the moment a customer taps your pod." : undefined
            }
          />
        )}

        {visibleTaps.length > 0 && (
          <>
            {/* Column titles for wider screens; on phones each row explains itself. */}
            <div
              className={cn(
                tapGridClasses,
                "hidden px-3 pt-2 pb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase md:grid",
              )}
            >
              <span>Amount</span>
              <span>Time</span>
              <span>Terminal</span>
              <span>Network</span>
              <span>Reference</span>
              <span className="text-right">Status</span>
            </div>
            <ul>
              <AnimatePresence initial={false}>
                {visibleTaps.map((tap) => (
                  <TapRow key={tap.id} tap={tap} isNew={new Date(tap.created_at).getTime() > openedAt} />
                ))}
              </AnimatePresence>
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
