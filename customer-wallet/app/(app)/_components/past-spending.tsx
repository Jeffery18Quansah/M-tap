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
        <dl className="grid grid-cols-3 gap-3 sm:gap-4">
          {totals.map((total) => (
            <div key={total.label} className="min-w-0 rounded-2xl bg-muted/60 p-3 sm:p-4">
              <dt className="text-xs font-medium text-muted-foreground sm:text-sm">{total.label}</dt>
              <dd className="mt-1 truncate font-heading text-base font-extrabold tracking-tight tabular-nums sm:text-xl">
                {formatPesewas(total.spent)}
              </dd>
              <dd className="mt-0.5 text-xs text-muted-foreground">{paymentsText(total.count)}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6">
          <p className="mb-3 text-sm font-medium text-muted-foreground">Each day this week</p>
          {highest === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No payments in the last 7 days.</p>
          ) : (
            <ol className="flex h-36 items-end gap-2 sm:gap-3" aria-label="Spent each day, last 7 days">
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
          )}
        </div>
      </div>
    </section>
  );
}
