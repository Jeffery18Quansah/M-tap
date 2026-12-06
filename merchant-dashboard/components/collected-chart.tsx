"use client";

import type { DateRangeModel } from "@/models/report";
import BarChart from "@/components/bar-chart";
import { toDateKey } from "@/lib/date-range";
import type { TapModel } from "@/models/tap";
import { formatPesewas } from "@/lib/money";

interface CollectedChartInterface {
  range: DateRangeModel;
  transactions: TapModel[] | undefined;
}

const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

// Money collected over a range: by hour for a single day, by day otherwise. Used on Live (today) and Reports.
export default function CollectedChart({ range, transactions }: CollectedChartInterface) {
  if (!transactions) return null;

  // variables
  const paid = transactions.filter((tap) => tap.settlement_state === "SETTLED");
  const isOneDay = range.from === range.to;
  const totals = new Map<string, number>();
  const add = (key: string, amount: number) => totals.set(key, (totals.get(key) ?? 0) + amount);

  let data: { label: string; value: number }[];
  if (isOneDay) {
    paid.forEach((tap) => add(String(new Date(tap.created_at).getHours()), tap.amount_pesewas));
    // From the first busy hour to the last (at least 6am to 9pm), so a quiet night doesn't squash the day.
    const hours = [...totals.keys()].map(Number);
    const first = Math.min(6, ...hours);
    const last = Math.max(21, ...hours);
    data = Array.from({ length: last - first + 1 }, (_, offset) => {
      const hour = first + offset;
      return { label: `${String(hour).padStart(2, "0")}:00`, value: totals.get(String(hour)) ?? 0 };
    });
  } else {
    paid.forEach((tap) => add(toDateKey(new Date(tap.created_at)), tap.amount_pesewas));
    data = [];
    const day = new Date(`${range.from}T00:00:00`);
    const end = new Date(`${range.to}T00:00:00`);
    while (day <= end) {
      data.push({ label: dayLabel.format(day), value: totals.get(toDateKey(day)) ?? 0 });
      day.setDate(day.getDate() + 1);
    }
  }

  return (
    <section aria-labelledby="report-chart-title" className="rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div className="mb-4">
        <h2 id="report-chart-title" className="text-xl font-bold tracking-tight">
          {isOneDay ? "Collected each hour" : "Collected each day"}
        </h2>
        <p className="text-sm text-muted-foreground">Paid taps only. Hover or use the arrow keys for each bar.</p>
      </div>
      {paid.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">No paid taps {isOneDay ? "on this day" : "in this range"} yet.</p>
      ) : (
        <BarChart
          data={data}
          formatValue={formatPesewas}
          summary={`Money collected ${isOneDay ? "each hour" : "each day"}, ${data.length} bars, total ${formatPesewas(paid.reduce((sum, tap) => sum + tap.amount_pesewas, 0))}.`}
        />
      )}
    </section>
  );
}
