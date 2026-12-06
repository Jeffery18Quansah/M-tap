"use client";

import { ArrowDownRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react";

import type { OverviewModel } from "@/models/overview";
import { formatCedis, formatNumber } from "@/lib/format";
import BarChart from "@/components/bar-chart";
import { cn } from "@/lib/utils";

interface MoneyHeroInterface {
  overview: OverviewModel;
  phrase: string;
}

const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// The headline: money moved in the range, how it compares with the period before, and the daily trend.
export default function MoneyHero({ overview, phrase }: MoneyHeroInterface) {
  // variables
  const { money, taps, range_days: days } = overview;
  const change =
    money.previous_volume_pesewas > 0
      ? Math.round(((money.volume_pesewas - money.previous_volume_pesewas) / money.previous_volume_pesewas) * 100)
      : null;
  const data = overview.daily.map((day) => ({
    label: dayLabel.format(new Date(`${day.date}T00:00:00Z`)),
    value: day.volume_pesewas,
  }));
  const hasTrend = data.length > 1 && data.some((point) => point.value > 0);

  return (
    <section
      aria-labelledby="money-title"
      className="grid gap-6 rounded-[1.75rem] border bg-card p-5 sm:p-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:gap-10"
    >
      <div className="flex flex-col justify-between gap-6">
        <div>
          <h2 id="money-title" className="text-sm font-medium text-muted-foreground">
            Money moved {phrase}
          </h2>
          <p className="mt-2 font-heading text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
            {formatCedis(money.volume_pesewas)}
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            {change === null ? (
              <span className="text-muted-foreground">Nothing to compare with in the {days === 1 ? "day" : `${days} days`} before</span>
            ) : (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold",
                  change >= 0 ? "bg-success-soft text-success" : "bg-destructive/10 text-destructive",
                )}
              >
                {change >= 0 ? <ArrowUpRightIcon weight="bold" aria-hidden="true" /> : <ArrowDownRightIcon weight="bold" aria-hidden="true" />}
                {change > 0 ? "+" : ""}
                {change}%
                <span className="sr-only">on the {days === 1 ? "day" : `${days} days`} before</span>
              </span>
            )}
            {change !== null && <span className="text-muted-foreground">on the {days === 1 ? "day" : `${days} days`} before</span>}
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-4 border-t pt-5">
          <div>
            <dt className="text-xs text-muted-foreground">Payments</dt>
            <dd className="mt-1 font-heading text-base font-bold whitespace-nowrap tabular-nums sm:text-xl">{formatNumber(taps.settled)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Average</dt>
            <dd className="mt-1 font-heading text-base font-bold whitespace-nowrap tabular-nums sm:text-xl">{formatCedis(money.average_payment_pesewas)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Today</dt>
            <dd className="mt-1 font-heading text-base font-bold whitespace-nowrap tabular-nums sm:text-xl">{formatCedis(money.volume_today_pesewas)}</dd>
          </div>
        </dl>
      </div>

      <div className="min-w-0 self-end">
        {hasTrend ? (
          <BarChart
            data={data}
            formatValue={(value) => formatCedis(value)}
            summary={`Money moved each day ${phrase}.`}
          />
        ) : (
          <div className="flex h-full min-h-40 items-center justify-center rounded-2xl bg-muted/40 p-6 text-center text-sm text-muted-foreground">
            {data.length > 1 ? `No payments ${phrase} yet. The daily trend appears here.` : "Pick 7 days or more to see the daily trend."}
          </div>
        )}
      </div>
    </section>
  );
}
