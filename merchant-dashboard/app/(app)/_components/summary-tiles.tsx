"use client";

import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-error";
import StatTile from "@/components/stat-tile";
import { formatPesewas } from "@/lib/money";
import { useSummary } from "@/hooks";
import { cn } from "@/lib/utils";

export default function SummaryTiles() {
  // hooks
  const { data, isPending, isError, error, refetch } = useSummary();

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
        <ErrorMessage description={getErrorMessage(error, "We couldn't load today's totals.")} onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <section aria-label="Today's totals" className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <StatTile isHero label="Collected today" value={formatPesewas(data.collected_today_pesewas)} note="Paid taps only" />
      <StatTile
        label="Pending payout"
        value={data.pending_payout_pesewas === null ? "—" : formatPesewas(data.pending_payout_pesewas)}
        note={data.pending_payout_pesewas === null ? "Owner and managers only" : "Paid out by Paystack"}
      />
      <StatTile label="Paid taps" value={String(data.taps_today)} note="Completed today" />
      <StatTile label="Average payment" value={formatPesewas(data.average_ticket_pesewas)} note="Per paid tap" />
    </section>
  );
}
