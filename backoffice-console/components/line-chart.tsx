"use client";

import { type KeyboardEvent, type PointerEvent, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export interface LineChartPoint {
  // Shown under the chart and in the tooltip, e.g. "14:05".
  label: string;
  value: number;
}

interface LineChartInterface {
  data: LineChartPoint[];
  // What one value means, for the tooltip and screen readers, e.g. "taps".
  unit: string;
  // A sentence describing the chart for screen readers.
  summary: string;
  // Writes a value for the tooltip and the screen-reader table, unit included, e.g. "GHS 1,234.00".
  // Without it a value shows as the number followed by the unit.
  formatValue?: (value: number) => string;
  // Shorter labels for the y-axis, e.g. "GHS 1.2K".
  formatAxis?: (value: number) => string;
  // Width of the y-axis labels in rem; widen it for long labels like money.
  axisWidth?: number;
  className?: string;
}

const HEIGHT = 200;

// Rounds the top of the y-axis up to a tidy number (e.g. 47 -> 50), so gridlines land on round values.
function niceMax(value: number): number {
  if (value <= 0) return 10;
  const step = 10 ** Math.floor(Math.log10(value));

  return Math.ceil((value * 1.1) / step) * step;
}

// A single-series line chart, following the dataviz guidelines:
// thin 2px line, recessive grid, a crosshair + tooltip on hover (and with arrow keys),
// one direct label on the latest value, no legend (one series), and a hidden table for screen readers.
export default function LineChart({ data, unit, summary, formatValue, formatAxis, axisWidth = 2, className }: LineChartInterface) {
  // state
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // hooks
  const plotRef = useRef<HTMLDivElement>(null);

  // variables
  const max = niceMax(Math.max(...data.map((point) => point.value)));
  const gridValues = [0, max / 2, max];
  const xFor = (index: number) => (data.length <= 1 ? 0 : (index / (data.length - 1)) * 100);
  const yFor = (value: number) => HEIGHT - (value / max) * HEIGHT;
  const path = data.map((point, index) => `${index === 0 ? "M" : "L"}${xFor(index)},${yFor(point.value)}`).join(" ");
  const lastIndex = data.length - 1;
  const shownIndex = activeIndex ?? lastIndex;
  const shown = data[shownIndex];
  const labelIndexes = [0, Math.floor(lastIndex / 2), lastIndex];
  const writeValue = (value: number) => (formatValue ? formatValue(value) : `${value} ${unit}`);
  const writeAxis = formatAxis ?? String;

  // functions
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box || data.length === 0) return;

    const fraction = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    setActiveIndex(Math.round(fraction * lastIndex));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") setActiveIndex(Math.max(0, shownIndex - 1));
    if (event.key === "ArrowRight") setActiveIndex(Math.min(lastIndex, shownIndex + 1));
    if (event.key === "Escape") setActiveIndex(null);
  };

  if (data.length === 0) return null;

  return (
    <figure className={cn("flex flex-col gap-2", className)}>
      <div className="flex gap-3">
        {/* y-axis labels, recessive */}
        <div
          className="relative shrink-0 text-right text-xs text-muted-foreground tabular-nums"
          style={{ height: HEIGHT, width: `${axisWidth}rem` }}
          aria-hidden="true"
        >
          {gridValues.map((value) => (
            <span key={value} className="absolute right-0 -translate-y-1/2" style={{ top: yFor(value) }}>
              {writeAxis(value)}
            </span>
          ))}
        </div>

        <div
          ref={plotRef}
          role="img"
          aria-label={summary}
          tabIndex={0}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setActiveIndex(null)}
          onKeyDown={handleKeyDown}
          onBlur={() => setActiveIndex(null)}
          className="relative flex-1 cursor-crosshair rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          style={{ height: HEIGHT }}
        >
          <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            {gridValues.map((value) => (
              <line
                key={value}
                x1="0"
                x2="100"
                y1={yFor(value)}
                y2={yFor(value)}
                className="stroke-border"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {/* non-scaling-stroke keeps the line exactly 2px however wide the chart is */}
            <path
              d={path}
              fill="none"
              className="stroke-chart-line"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Crosshair and marker are HTML so they stay round and sharp at any width. */}
          {activeIndex !== null && (
            <span className="pointer-events-none absolute inset-y-0 w-px bg-foreground/25" style={{ left: `${xFor(activeIndex)}%` }} aria-hidden="true" />
          )}
          <span
            className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-chart-line"
            style={{ left: `${xFor(shownIndex)}%`, top: yFor(shown.value) }}
            aria-hidden="true"
          />

          {/* Tooltip while hovering; otherwise one direct label on the latest value. */}
          <div
            className={cn(
              "pointer-events-none absolute w-max -translate-y-[calc(100%+12px)] rounded-xl border bg-popover px-3 py-2 text-xs shadow-md",
              xFor(shownIndex) > 70 ? "-translate-x-full" : xFor(shownIndex) < 30 ? "translate-x-0" : "-translate-x-1/2",
            )}
            style={{ left: `${xFor(shownIndex)}%`, top: yFor(shown.value) }}
            aria-hidden="true"
          >
            <span className="block font-heading text-sm font-bold tabular-nums">
              {writeValue(shown.value)}
            </span>
            <span className="block text-muted-foreground">{activeIndex === null ? `Latest · ${shown.label}` : shown.label}</span>
          </div>
        </div>
      </div>

      {/* x-axis labels: start, middle, end */}
      <div className="relative h-4 text-xs text-muted-foreground tabular-nums" style={{ marginLeft: `${axisWidth + 0.75}rem` }} aria-hidden="true">
        {labelIndexes.map((index, position) => (
          <span
            key={index}
            className={cn("absolute", position === 0 ? "left-0" : position === 2 ? "right-0" : "-translate-x-1/2")}
            style={position === 1 ? { left: `${xFor(index)}%` } : undefined}
          >
            {data[index].label}
          </span>
        ))}
      </div>

      {/* The same data as a table, for screen readers. The div hides it: sr-only on a table alone still lets it widen the page. */}
      <div className="sr-only">
        <table>
          <caption>{summary}</caption>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.label}>
                <td>{point.label}</td>
                <td>{writeValue(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
