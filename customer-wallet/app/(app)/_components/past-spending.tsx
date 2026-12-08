"use client";

import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-error";
import { formatPesewas } from "@/lib/money";
import type { SpendDayModel } from "@/models/customer";
import { useSpendingHistory } from "@/hooks";
import { cn } from "@/lib/utils";

import SectionHeader from "./section-header";

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const fullDay = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "short" });

const toDate = (key: string) => new Date(`${key}T00:00:00`);

function sum(days: SpendDayModel[]) {
  return days.reduce(
    (total, day) => ({ spent: total.spent + day.spent_pesewas, count: total.count + day.payment_count }),
    { spent: 0, count: 0 },
  );
}

const paymentsText = (count: number) => (count === 1 ? "1 payment" : `${count} payments`);

// What was spent on past days: yesterday, the last 7 and 30 days, and a bar for each of the last 7.
export default function PastSpending() {
  // hooks
  const { data, isPending, isError, error, refetch } = useSpendingHistory();

  if (isPending) {
    return (
      <section aria-busy="true" aria-label="Loading past spending">
        <Skeleton className="mb-4 h-7 w-40 rounded-xl" />
        <Skeleton className="h-64 w-full rounded-[1.75rem]" />
      </section>
    );
  }

  if (isError) {
    return (
      <section>
        <SectionHeader title="Past spending" />
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage
            description={getErrorMessage(error, "We couldn't load your past spending.")}
            onRetry={() => refetch()}
          />
        </div>
      </section>
    );
  }

  // variables
  const days = data.days;
  const lastWeek = days.slice(-7);
  const yesterday = sum(days.slice(-2, -1));
  const week = sum(lastWeek);
  const month = { spent: data.total_pesewas, count: data.payment_count };
  const highest = Math.max(...lastWeek.map((day) => day.spent_pesewas), 0);

  const totals = [
    { label: "Yesterday", ...yesterday },
    { label: "Last 7 days", ...week },
    { label: "Last 30 days", ...month },
  ];

  return (
    <section aria-labelledby="past-spending-title">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="past-spending-title" className="text-xl font-bold tracking-tight">
          Past spending
        </h2>
      </div>

      <div className="rounded-[1.75rem] border bg-card p-5 sm:p-6">
        {/* Phones: one row per total, amount on the right. Wider screens: three tiles. */}
        <dl className="divide-y overflow-hidden rounded-2xl bg-muted/60 sm:grid sm:grid-cols-3 sm:gap-4 sm:divide-y-0 sm:rounded-none sm:bg-transparent">
          {totals.map((total) => (
            <div
              key={total.label}
              className="grid min-w-0 grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-3 sm:block sm:rounded-2xl sm:bg-muted/60 sm:p-4"
            >
              <dt className="col-start-1 row-start-1 text-sm font-medium text-muted-foreground">{total.label}</dt>
              <dd className="col-start-2 row-span-2 row-start-1 truncate font-heading text-lg font-extrabold tracking-tight tabular-nums sm:mt-1 sm:text-xl">
                {formatPesewas(total.spent)}
              </dd>
              <dd className="col-start-1 row-start-2 text-xs text-muted-foreground sm:mt-0.5">{paymentsText(total.count)}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6">
          <p className="mb-3 text-sm font-medium text-muted-foreground">Each day this week</p>
          {/* With nothing spent, the days still show, as a short row of empty bars. */}
          <ol className={cn("flex items-end gap-2 sm:gap-3", highest === 0 ? "h-10" : "h-36")} aria-label="Spent each day, last 7 days">
              {lastWeek.map((day, index) => {
                const isToday = index === lastWeek.length - 1;
                const height = day.spent_pesewas === 0 ? 0 : Math.max(6, Math.round((day.spent_pesewas * 100) / highest));
                const label = `${isToday ? "Today" : fullDay.format(toDate(day.date))}: ${formatPesewas(day.spent_pesewas)}, ${paymentsText(day.payment_count)}`;

                return (
                  <li key={day.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2" title={label}>
                    <span className="sr-only">{label}</span>
                    <div className="flex w-full flex-1 items-end" aria-hidden="true">
                      <div
                        className={cn(
                          "w-full rounded-t-lg transition-[height] duration-500",
                          day.spent_pesewas === 0 ? "h-1 bg-muted" : isToday ? "bg-primary" : "bg-foreground/80",
                        )}
                        style={day.spent_pesewas === 0 ? undefined : { height: `${height}%` }}
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className={cn("text-xs", isToday ? "font-semibold text-foreground" : "text-muted-foreground")}
                    >
                      {isToday ? "Today" : weekday.format(toDate(day.date))}
                    </span>
                  </li>
                );
              })}
          </ol>
          {highest === 0 && <p className="mt-3 text-center text-sm text-muted-foreground">No payments in the last 7 days.</p>}
        </div>
      </div>
    </section>
  );
}
