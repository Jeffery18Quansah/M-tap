"use client";

import type { OverviewModel } from "@/models/overview";
import LineChart from "@/components/line-chart";
import { formatCedis } from "@/lib/format";

interface VolumeChartCardInterface {
  overview: OverviewModel;
}

const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// Money moved each day across all merchants.
export default function VolumeChartCard({ overview }: VolumeChartCardInterface) {
  // variables
  const data = overview.daily.map((day) => ({ label: dayLabel.format(new Date(`${day.date}T00:00:00Z`)), value: day.volume_pesewas }));
  const best = overview.daily.reduce((top, day) => (day.volume_pesewas > top.volume_pesewas ? day : top), overview.daily[0]);

  return (
    <section aria-labelledby="volume-chart-title" className="rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div className="mb-6">
        <h2 id="volume-chart-title" className="text-xl font-bold tracking-tight">
          Money moved each day
        </h2>
        <p className="text-sm text-muted-foreground">Settled payments, all merchants. Hover or use the arrow keys for each day.</p>
      </div>
      {data.length > 1 ? (
        <LineChart
          data={data}
          unit="cedis"
          formatValue={(value) => formatCedis(value)}
          formatAxis={(value) => formatCedis(value, { compact: true }).replace("GHS ", "")}
          axisWidth={2.5}
          summary={`Money moved each day. Best day ${best ? `${dayLabel.format(new Date(`${best.date}T00:00:00Z`))}, ${formatCedis(best.volume_pesewas)}` : "none"}.`}
        />
      ) : (
        <p className="py-16 text-center text-sm text-muted-foreground">Pick 7 days or more to see the trend.</p>
      )}
    </section>
  );
}
