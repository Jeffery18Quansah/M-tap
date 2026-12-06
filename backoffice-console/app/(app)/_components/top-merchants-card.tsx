"use client";

import Link from "next/link";

import type { OverviewModel } from "@/models/overview";
import { formatCedis, formatNumber } from "@/lib/format";
import { routes } from "@/routes";

interface TopMerchantsCardInterface {
  overview: OverviewModel;
  phrase: string;
}

// The five merchants that took the most money in the range.
export default function TopMerchantsCard({ overview, phrase }: TopMerchantsCardInterface) {
  // variables
  const top = overview.top_merchants;
  const max = Math.max(1, ...top.map((merchant) => merchant.volume_pesewas));

  return (
    <section aria-labelledby="top-merchants-title" className="flex flex-col rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div className="mb-5">
        <h2 id="top-merchants-title" className="text-xl font-bold tracking-tight">
          Top merchants
        </h2>
        <p className="text-sm text-muted-foreground">By money taken {overview.range_days === 1 ? "today" : phrase}.</p>
      </div>

      {top.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No payments {phrase} yet.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {top.map((merchant, index) => (
            <li key={merchant.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <Link
                  href={`${routes.merchants}?q=${encodeURIComponent(merchant.merchant_code)}`}
                  className="min-w-0 truncate font-medium hover:underline focus-visible:underline focus-visible:outline-none"
                >
                  <span className="mr-2 text-muted-foreground tabular-nums">{index + 1}</span>
                  {merchant.business_name}
                </Link>
                <span className="shrink-0 font-semibold tabular-nums">{formatCedis(merchant.volume_pesewas)}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div className="h-full rounded-full bg-chart-line" style={{ width: `${(merchant.volume_pesewas / max) * 100}%` }} />
              </div>
              <p className="text-xs text-muted-foreground">
                {merchant.merchant_code} · {formatNumber(merchant.taps)} {merchant.taps === 1 ? "payment" : "payments"}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
