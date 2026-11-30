"use client";

import { DownloadSimpleIcon, ReceiptIcon } from "@phosphor-icons/react";

import TapRow, { tapGridClasses } from "@/components/tap-row";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import type { DateRangeModel } from "@/models/report";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { formatRange } from "@/lib/date-range";
import type { TapModel } from "@/models/tap";
import { cn } from "@/lib/utils";

// Only the newest payments are shown on screen; the CSV has every row.
const PREVIEW_ROWS = 15;

interface ReportResultsInterface {
  range: DateRangeModel;
  transactions: TapModel[] | undefined;
  isPending: boolean;
  isRefreshing: boolean;
  error: unknown;
  onRetry: () => void;
  isDownloading: boolean;
  onDownload: () => void;
}

export default function ReportResults({
  range,
  transactions,
  isPending,
  isRefreshing,
  error,
  onRetry,
  isDownloading,
  onDownload,
}: ReportResultsInterface) {
  // variables
  const count = transactions?.length ?? 0;
  const preview = transactions?.slice(0, PREVIEW_ROWS) ?? [];

  return (
    <section aria-labelledby="report-results-title">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="report-results-title" className="text-xl font-bold tracking-tight">
            {formatRange(range)}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isPending ? "Loading payments…" : `${count} ${count === 1 ? "payment" : "payments"}`}
          </p>
        </div>
        <Button size="lg" onClick={onDownload} disabled={isPending || count === 0 || isDownloading}>
          <DownloadSimpleIcon data-icon="inline-start" />
          {isDownloading ? "Preparing CSV…" : "Download CSV"}
        </Button>
      </div>

      {/* Fades slightly while a new range loads, instead of flashing empty. */}
      <div className={cn("rounded-[1.75rem] border bg-card p-2 transition-opacity sm:p-3", isRefreshing && "opacity-60")}>
        {isPending && (
          <div className="flex flex-col gap-1 p-1" aria-busy="true" aria-label="Loading payments">
            {[0, 1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-14 rounded-2xl" />
            ))}
          </div>
        )}

        {Boolean(error) && (
          <ErrorMessage description={getErrorMessage(error, "We couldn't load payments for this range.")} onRetry={onRetry} />
        )}

        {transactions && count === 0 && (
          <StateMessage
            icon={<ReceiptIcon size={24} aria-hidden="true" />}
            title="No payments in this range"
            description="Try a wider range, or check another day."
          />
        )}

        {preview.length > 0 && (
          <>
            <div
              className={cn(
                tapGridClasses,
                "hidden px-3 pt-2 pb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase md:grid",
              )}
            >
              <span>Amount</span>
              <span>Date</span>
              <span>Terminal</span>
              <span>Network</span>
              <span>Reference</span>
              <span className="text-right">Status</span>
            </div>
            <ul>
              {preview.map((tap) => (
                <TapRow key={tap.id} tap={tap} showDate />
              ))}
            </ul>
            {count > PREVIEW_ROWS && (
              <p className="px-3 pt-3 pb-2 text-center text-sm text-muted-foreground">
                Showing the latest {PREVIEW_ROWS} of {count} payments. Download the CSV for the full list.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
