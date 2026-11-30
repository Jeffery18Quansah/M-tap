"use client";

import type { TokenStatus } from "@/models/token";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { tokenStatusDisplay } from "@/lib/status";
import StatusText from "@/components/status-text";
import { getErrorMessage } from "@/lib/api-error";
import { formatNumber } from "@/lib/format";
import { useTokenInventory } from "@/hooks";

const order: TokenStatus[] = ["UNCLAIMED", "PENDING_ACTIVATION", "ACTIVE", "FROZEN", "REVOKED"];

// Five numbers with their share of the total. Plain tiles read faster than a chart for five values.
export default function InventoryTiles() {
  // hooks
  const { data: inventory, isPending, isError, error, refetch } = useTokenInventory();

  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5" aria-busy="true" aria-label="Loading inventory">
        {order.map((status) => (
          <Skeleton key={status} className="h-32 rounded-3xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-[1.75rem] border bg-card">
        <ErrorMessage description={getErrorMessage(error, "We couldn't load the inventory.")} onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <section aria-labelledby="inventory-title">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id="inventory-title" className="text-xl font-bold tracking-tight">
          Inventory
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums">{formatNumber(inventory.total)} tags in total</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        {order.map((status) => {
          const count = inventory.counts[status];
          const share = inventory.total > 0 ? (count / inventory.total) * 100 : 0;

          return (
            <div key={status} className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
              <dt>
                <StatusText status={tokenStatusDisplay[status]} />
              </dt>
              <dd>
                <span className="block font-heading text-3xl font-extrabold tracking-tight tabular-nums">
                  {formatNumber(count)}
                </span>
                <span className="block text-sm text-muted-foreground tabular-nums">{share.toFixed(1)}% of all tags</span>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
