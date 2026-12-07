"use client";

import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-error";
import StatTile from "@/components/stat-tile";
import { formatPesewas } from "@/lib/money";
import { useSummary } from "@/hooks";
import type { LivePeriod } from "@/lib/date-range";
import type { DateRangeModel } from "@/models/report";
import { cn } from "@/lib/utils";

interface SummaryTilesInterface {
  period: LivePeriod;
  range: DateRangeModel;
}

// How each period reads in a tile: "Collected today", "Completed in the last 7 days".
const periodWords: Record<LivePeriod, { collected: string; when: string; label: string; aria: string }> = {
  today: { collected: "Collected today", when: "Completed today", label: "today's", aria: "Totals for today" },
  yesterday: { collected: "Collected yesterday", when: "Completed yesterday", label: "yesterday's", aria: "Totals for yesterday" },
  last7: { collected: "Collected, last 7 days", when: "In the last 7 days", label: "the last 7 days'", aria: "Totals for the last 7 days" },
  last30: { collected: "Collected, last 30 days", when: "In the last 30 days", label: "the last 30 days'", aria: "Totals for the last 30 days" },
};

export default function SummaryTiles({ period, range }: SummaryTilesInterface) {
  // hooks
  const { data, isPending, isError, error, refetch } = useSummary(range);

  // variables
  const words = periodWords[period];

  if (isPending) {
    return (
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-[1.4fr_1fr_1fr_1fr]" aria-busy="true" aria-label="Loading totals">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className={cn("rounded-[1.75rem] sm:h-36", item === 0 ? "h-36" : "h-14")} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-[1.75rem] border bg-card">
        <ErrorMessage description={getErrorMessage(error, `We couldn't load ${words.label} totals.`)} onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <section aria-label={words.aria} className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <StatTile isHero label={words.collected} value={formatPesewas(data.collected_pesewas)} note="Paid taps only" />
      {/* Only today's money is still waiting for Paystack; for past days show what didn't go through. */}
      {period === "today" ? (
        <StatTile
          label="Pending payout"
          value={data.pending_payout_pesewas === null ? "—" : formatPesewas(data.pending_payout_pesewas)}
          note={data.pending_payout_pesewas === null ? "Owner and managers only" : "Paid out by Paystack"}
        />
      ) : (
        <StatTile label="Declined taps" value={String(data.declined_taps)} note="Declined or timed out" />
      )}
      <StatTile label="Paid taps" value={String(data.paid_taps)} note={words.when} />
      <StatTile label="Average payment" value={formatPesewas(data.average_ticket_pesewas)} note="Per paid tap" />
    </section>
  );
}
