"use client";

import { Skeleton } from "@/components/ui/skeleton";
import StatTile from "@/components/stat-tile";
import type { TapModel } from "@/models/tap";
import { formatPesewas } from "@/lib/money";
import { cn } from "@/lib/utils";

interface ReportSummaryInterface {
  transactions: TapModel[] | undefined;
  isPending: boolean;
}

// Totals for the chosen range, worked out from its payments (all whole pesewas).
export default function ReportSummary({ transactions, isPending }: ReportSummaryInterface) {
  if (isPending || !transactions) {
    return (
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-[1.4fr_1fr_1fr_1fr]" aria-busy="true" aria-label="Loading totals">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className={cn("rounded-[1.75rem] sm:h-36", item === 0 ? "h-36" : "h-14")} />
        ))}
      </div>
    );
  }

  // variables
  const paid = transactions.filter((tap) => tap.settlement_state === "SETTLED");
  const collected = paid.reduce((total, tap) => total + tap.amount_pesewas, 0);
  const declined = transactions.filter(
    (tap) => tap.settlement_state === "DECLINED" || tap.settlement_state === "TIMEOUT",
  ).length;
  // Rounded to a whole pesewa, just for display.
  const average = paid.length ? Math.round(collected / paid.length) : 0;

  return (
    <section aria-label="Totals for this range" className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <StatTile isHero label="Collected" value={formatPesewas(collected)} note="Paid taps only" />
      <StatTile label="Paid taps" value={String(paid.length)} note="Completed in this range" />
      <StatTile label="Declined" value={String(declined)} note="Includes timed-out prompts" />
      <StatTile label="Average payment" value={formatPesewas(average)} note="Per paid tap" />
    </section>
  );
}
