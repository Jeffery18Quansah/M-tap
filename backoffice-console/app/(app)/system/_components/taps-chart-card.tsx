"use client";

import type { TelemetryModel } from "@/models/telemetry";
import LineChart from "@/components/line-chart";
import { formatTime } from "@/lib/dates";

interface TapsChartCardInterface {
  telemetry: TelemetryModel;
}

export default function TapsChartCard({ telemetry }: TapsChartCardInterface) {
  // variables
  const data = telemetry.taps_per_minute.map((point) => ({ label: formatTime(point.minute), value: point.count }));
  const peak = Math.max(...data.map((point) => point.value));
  const latest = data[data.length - 1]?.value ?? 0;

  return (
    <section aria-labelledby="taps-chart-title" className="rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div className="mb-6">
        <h2 id="taps-chart-title" className="text-xl font-bold tracking-tight">
          Taps per minute
        </h2>
        <p className="text-sm text-muted-foreground">Last 30 minutes, all merchants. Hover or use the arrow keys for each minute.</p>
      </div>
      <LineChart
        data={data}
        unit="taps"
        summary={`Taps per minute over the last 30 minutes. Latest ${latest}, peak ${peak}.`}
      />
    </section>
  );
}
