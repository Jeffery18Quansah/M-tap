"use client";

import { ContactlessPaymentIcon, DeviceTabletIcon, StorefrontIcon, UsersThreeIcon } from "@phosphor-icons/react";
import { useState } from "react";

import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/format";
import PageHeader from "@/components/page-header";
import { getErrorMessage } from "@/lib/api-error";
import FadeIn from "@/components/fade-in";
import { formatTime } from "@/lib/dates";
import { useOverview } from "@/hooks";
import { cn } from "@/lib/utils";
import { routes } from "@/routes";
import type { OverviewModel } from "@/models/overview";

import TopMerchantsCard from "./top-merchants-card";
import EarningsCard from "./earnings-card";
import MoneyHero from "./money-hero";
import KpiCard from "./kpi-card";
import RiskBanner from "./risk-banner";

const ranges = [
  { days: 1, label: "Today", phrase: "today" },
  { days: 7, label: "7 days", phrase: "in 7 days" },
  { days: 30, label: "30 days", phrase: "in 30 days" },
  { days: 90, label: "90 days", phrase: "in 90 days" },
];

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
          action={<RangePicker days={days} onChange={setDays} isLoading={isPlaceholderData} className="max-md:hidden" />}
        />
      </FadeIn>

      {/* On phones the picker sits under the title, where there's room for it. */}
      <RangePicker days={days} onChange={setDays} isLoading={isPlaceholderData} className="md:hidden" />

      {/* Shows only when cards have been frozen; no wrapper, so it leaves no gap when hidden. */}
      <RiskBanner />

      {isPending && (
        <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading the overview">
          <Skeleton className="h-72 rounded-[1.75rem]" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-36 rounded-[1.75rem]" />
            ))}
          </div>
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

      {overview && <OverviewBody overview={overview} phrase={range.phrase} isDimmed={isPlaceholderData} />}
    </>
  );
}

interface RangePickerInterface {
  days: number;
  onChange: (days: number) => void;
  isLoading: boolean;
  className?: string;
}

// Radio buttons styled as a segmented control, so arrow keys move between ranges.
function RangePicker({ days, onChange, isLoading, className }: RangePickerInterface) {
  return (
    <fieldset className={cn("flex items-center gap-3", className)} aria-busy={isLoading}>
      <legend className="sr-only">Show figures for</legend>
      <div className="inline-flex rounded-full border bg-card p-1">
        {ranges.map((item) => (
          <label
            key={item.days}
            className={cn(
              "cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              days === item.days ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <input
              type="radio"
              name={`overview-range-${className ?? ""}`}
              value={item.days}
              checked={days === item.days}
              onChange={() => onChange(item.days)}
              className="sr-only"
            />
            {item.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface OverviewBodyInterface {
  overview: OverviewModel;
  phrase: string;
  // True while a newly picked range loads; the old figures stay on screen, faded.
  isDimmed: boolean;
}

function OverviewBody({ overview, phrase, isDimmed }: OverviewBodyInterface) {
  // variables
  const { taps, users, merchants, pods } = overview;
  const finished = taps.settled + taps.declined + taps.timed_out;

  return (
    <div className={cn("flex flex-col gap-4 transition-opacity sm:gap-6", isDimmed && "opacity-60")}>
      <MoneyHero overview={overview} phrase={phrase} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={ContactlessPaymentIcon}
          label="Payments that went through"
          value={finished > 0 ? `${(taps.success_rate_bps / 100).toFixed(0)}%` : "—"}
          detail={
            <>
              {formatNumber(taps.settled)} of {formatNumber(finished)} finished
              {taps.declined + taps.timed_out > 0 && ` · ${formatNumber(taps.declined + taps.timed_out)} declined`}
              {taps.stuck > 0 && <span className="text-warning"> · {formatNumber(taps.stuck)} stuck</span>}
            </>
          }
        />
        <KpiCard
          icon={UsersThreeIcon}
          label="Customers"
          value={formatNumber(users.total)}
          detail={`${formatNumber(users.new_in_range)} joined · ${formatNumber(users.paid_in_range)} paid ${phrase}`}
        />
        <KpiCard
          icon={StorefrontIcon}
          label="Active merchants"
          value={formatNumber(merchants.active)}
          href={merchants.awaiting_kyc > 0 ? `${routes.merchants}?status=PENDING_KYC` : routes.merchants}
          detail={
            merchants.awaiting_kyc > 0 ? (
              <span className="text-warning">{formatNumber(merchants.awaiting_kyc)} waiting for KYC review</span>
            ) : (
              `${formatNumber(merchants.total)} registered · ${formatNumber(merchants.new_in_range)} new ${phrase}`
            )
          }
        />
        <KpiCard
          icon={DeviceTabletIcon}
          label="Pods online"
          value={`${formatNumber(pods.online)} / ${formatNumber(pods.active)}`}
          href={routes.terminals}
          detail={
            pods.active - pods.online > 0 ? (
              <span className="text-warning">{formatNumber(pods.active - pods.online)} not checking in</span>
            ) : pods.active > 0 ? (
              "All active pods checking in"
            ) : (
              "No active pods yet"
            )
          }
        />
      </div>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <TopMerchantsCard overview={overview} phrase={phrase} />
        <EarningsCard overview={overview} phrase={phrase} />
      </div>
    </div>
  );
}
