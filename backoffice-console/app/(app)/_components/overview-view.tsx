"use client";

import { useState } from "react";

import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCedis, formatNumber } from "@/lib/format";
import PageHeader from "@/components/page-header";
import StatTile from "@/components/stat-tile";
import { getErrorMessage } from "@/lib/api-error";
import FadeIn from "@/components/fade-in";
import { formatTime } from "@/lib/dates";
import { useOverview } from "@/hooks";
import { cn } from "@/lib/utils";
import type { OverviewModel } from "@/models/overview";

import TopMerchantsCard from "./top-merchants-card";
import VolumeChartCard from "./volume-chart-card";
import RiskBanner from "./risk-banner";

const ranges = [
  { days: 1, label: "Today", phrase: "today" },
  { days: 7, label: "7 days", phrase: "in 7 days" },
  { days: 30, label: "30 days", phrase: "in 30 days" },
  { days: 90, label: "90 days", phrase: "in 90 days" },
];

// "+12% on the 30 days before" (shown under the headline figure), or null when there's nothing to compare with.
function trendFor(money: OverviewModel["money"], days: number) {
  if (money.previous_volume_pesewas <= 0) return null;
  const change = Math.round(((money.volume_pesewas - money.previous_volume_pesewas) / money.previous_volume_pesewas) * 100);
  return { change, text: `${change > 0 ? "+" : ""}${change}% on the ${days === 1 ? "day" : `${days} days`} before` };
}

// The business at a glance: money, taps, customers, merchants and pods. Switch health lives on System.
export default function OverviewView() {
  // state
  const [days, setDays] = useState(30);

  // hooks
  const { data: overview, isPending, isError, error, refetch, isPlaceholderData } = useOverview(days);

  // variables
  const range = ranges.find((item) => item.days === days) ?? ranges[2];

  return (
    <>
      <FadeIn>
        <PageHeader
          title="Overview"
          description={overview ? `How M-Tap is doing. Updated ${formatTime(overview.generated_at)}.` : "How M-Tap is doing."}
        />
      </FadeIn>

      {/* Radio buttons styled as a segmented control, so arrow keys move between ranges. */}
      <FadeIn delay={0.02}>
        <fieldset className="flex flex-wrap items-center gap-3">
          <legend className="sr-only">Show figures for</legend>
          <div className="inline-flex rounded-full border bg-card p-1">
            {ranges.map((item) => (
              <label
                key={item.days}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  days === item.days ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <input
                  type="radio"
                  name="overview-range"
                  value={item.days}
                  checked={days === item.days}
                  onChange={() => setDays(item.days)}
                  className="sr-only"
                />
                {item.label}
              </label>
            ))}
          </div>
          {isPlaceholderData && <span className="text-sm text-muted-foreground">Loading…</span>}
        </fieldset>
      </FadeIn>

      <FadeIn delay={0.03}>
        <RiskBanner />
      </FadeIn>

      {isPending && (
        <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading the overview">
          <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
              <Skeleton key={item} className="h-14 rounded-[1.75rem] sm:h-36" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-[1.75rem]" />
        </div>
      )}

      {isError && (
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage
            title="We couldn't load the overview"
            description={getErrorMessage(error, "The switch didn't answer. Check the backend is running.")}
            onRetry={() => refetch()}
          />
        </div>
      )}

      {overview && <OverviewBody overview={overview} days={days} phrase={range.phrase} isDimmed={isPlaceholderData} />}
    </>
  );
}

interface OverviewBodyInterface {
  overview: OverviewModel;
  days: number;
  phrase: string;
  // True while a newly picked range loads; the old figures stay on screen, faded.
  isDimmed: boolean;
}

function OverviewBody({ overview, days, phrase, isDimmed }: OverviewBodyInterface) {
  // variables
  const { money, taps, users, cards, merchants, pods } = overview;
  const trend = trendFor(money, days);
  const earned = money.fees_pesewas + money.linking_fees_pesewas;
  const finishedTaps = taps.settled + taps.declined + taps.timed_out;

  return (
    <div className={cn("flex flex-col gap-6 transition-opacity", isDimmed && "opacity-60")}>
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatTile
          isHero
          label={`Money moved ${phrase}`}
          value={formatCedis(money.volume_pesewas)}
          note={trend ? trend.text : `${formatNumber(taps.settled)} payments`}
        />
        <StatTile
          label={`M-Tap earned ${phrase}`}
          value={formatCedis(earned)}
          note={`${formatCedis(money.fees_pesewas)} fees · ${formatCedis(money.linking_fees_pesewas)} card linking`}
        />
        <StatTile
          label={`Taps ${phrase}`}
          value={formatNumber(taps.total)}
          note={finishedTaps > 0 ? `${(taps.success_rate_bps / 100).toFixed(1)}% went through` : "None finished yet"}
        />
        <StatTile
          label="Customers"
          value={formatNumber(users.total)}
          note={`${formatNumber(users.new_in_range)} new · ${formatNumber(users.paid_in_range)} paid ${phrase}`}
        />
        <StatTile
          label="Active merchants"
          value={formatNumber(merchants.active)}
          note={`of ${formatNumber(merchants.total)} · ${formatNumber(merchants.awaiting_kyc)} awaiting KYC`}
        />
        <StatTile
          label="Pods online"
          value={`${formatNumber(pods.online)} of ${formatNumber(pods.active)}`}
          note={`${formatNumber(pods.total)} pods registered`}
        />
        <StatTile
          label="Cards linked"
          value={formatNumber(cards.linked)}
          note={`${formatNumber(cards.linked_in_range)} new · ${formatNumber(cards.in_stock)} in stock`}
        />
        <StatTile
          label="Today so far"
          value={formatCedis(money.volume_today_pesewas)}
          note={`${formatNumber(taps.today)} taps · average payment ${formatCedis(money.average_payment_pesewas)}`}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <VolumeChartCard overview={overview} />
        <TopMerchantsCard overview={overview} phrase={phrase} />
      </div>
    </div>
  );
}
