"use client";

import { type KeyboardEvent, useState } from "react";

import { cn } from "@/lib/utils";

export interface BarChartPoint {
  // Shown under the bar and in the tooltip, e.g. "Mon 1 Dec" or "14:00".
  label: string;
  value: number;
}

interface BarChartInterface {
  data: BarChartPoint[];
  // Writes a value with its unit, e.g. "GH₵ 12.50".
  formatValue: (value: number) => string;
  // A sentence describing the chart for screen readers.
  summary: string;
  className?: string;
}

const HEIGHT = 180;

// One series of bars: a recessive baseline, one highlighted bar with its value on hover (or with
// the arrow keys), only a few x labels so they never crowd, and a hidden table for screen readers.
export default function BarChart({ data, formatValue, summary, className }: BarChartInterface) {
  // state
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // variables
  const max = Math.max(1, ...data.map((point) => point.value));
  const best = data.reduce((top, point, index) => (point.value > data[top].value ? index : top), 0);
  const shownIndex = activeIndex ?? best;
  const shown = data[shownIndex];
  const labelEvery = Math.max(1, Math.ceil(data.length / 5));

  // functions
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") setActiveIndex(Math.max(0, shownIndex - 1));
    if (event.key === "ArrowRight") setActiveIndex(Math.min(data.length - 1, shownIndex + 1));
    if (event.key === "Escape") setActiveIndex(null);
  };

  if (data.length === 0) return null;

  return (
    <figure className={cn("flex flex-col gap-3", className)}>
      <p className="text-sm" aria-hidden="true">
        <span className="font-heading text-lg font-bold tabular-nums">{formatValue(shown.value)}</span>{" "}
        <span className="text-muted-foreground">{activeIndex === null ? `best · ${shown.label}` : shown.label}</span>
      </p>

      <div
        role="img"
        aria-label={summary}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => setActiveIndex(null)}
        onBlur={() => setActiveIndex(null)}
        className="flex items-end gap-[3px] rounded-lg border-b outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-1.5"
        style={{ height: HEIGHT }}
      >
        {data.map((point, index) => (
          <div
            key={point.label}
            onPointerEnter={() => setActiveIndex(index)}
            className="flex h-full flex-1 cursor-crosshair items-end"
            aria-hidden="true"
          >
            <div
              className={cn(
                "w-full rounded-t-md transition-colors",
                index === shownIndex ? "bg-chart-1" : "bg-chart-1/35",
                point.value === 0 && "bg-border",
              )}
              style={{ height: point.value === 0 ? 2 : `${Math.max(3, (point.value / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>

      <div className="flex gap-[3px] text-xs text-muted-foreground tabular-nums sm:gap-1.5" aria-hidden="true">
        {data.map((point, index) => (
          // Each label is centred on its bar and may run wider than it; only every few bars get one.
          <span key={point.label} className="relative h-4 flex-1">
            {index % labelEvery === 0 && (
              <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{point.label}</span>
            )}
          </span>
        ))}
      </div>

      {/* The same data as a table, for screen readers. */}
      <div className="sr-only">
        <table>
          <caption>{summary}</caption>
          <tbody>
            {data.map((point) => (
              <tr key={point.label}>
                <td>{point.label}</td>
                <td>{formatValue(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
