import type { DateRangeModel } from "@/models/report";

export type RangePreset = "today" | "yesterday" | "last7" | "month";

export const rangePresetLabels: Record<RangePreset, string> = {
  today: "Today",
  yesterday: "Yesterday",
  last7: "Last 7 days",
  month: "This month",
};

const DAY_MS = 86_400_000;

// A Date as "YYYY-MM-DD" in local time (what <input type="date"> uses).
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

export function getPresetRange(preset: RangePreset, today: Date): DateRangeModel {
  const todayKey = toDateKey(today);

  switch (preset) {
    case "today":
      return { from: todayKey, to: todayKey };
    case "yesterday": {
      const yesterday = toDateKey(new Date(today.getTime() - DAY_MS));
      return { from: yesterday, to: yesterday };
    }
    case "last7":
      return { from: toDateKey(new Date(today.getTime() - 6 * DAY_MS)), to: todayKey };
    case "month":
      return { from: toDateKey(new Date(today.getFullYear(), today.getMonth(), 1)), to: todayKey };
  }
}

// The periods the Live page's totals can show.
export type LivePeriod = "today" | "yesterday" | "last7" | "last30";

export const livePeriodLabels: Record<LivePeriod, string> = {
  today: "Today",
  yesterday: "Yesterday",
  last7: "7 days",
  last30: "30 days",
};

export function getLivePeriodRange(period: LivePeriod, today: Date): DateRangeModel {
  if (period === "last30") {
    return { from: toDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29)), to: toDateKey(today) };
  }
  return getPresetRange(period, today);
}

// Returns a message if the range can't be used, or null if it's fine.
export function rangeProblem(range: DateRangeModel, today: Date): string | null {
  if (!range.from || !range.to) return "Pick a start and end date.";
  if (range.from > range.to) return "The start date must be on or before the end date.";
  if (range.to > toDateKey(today)) return "The end date can't be in the future.";

  return null;
}

const labelFormatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

// "28 Nov 2026" or "21 Nov 2026 – 28 Nov 2026"
export function formatRange({ from, to }: DateRangeModel): string {
  const start = labelFormatter.format(new Date(`${from}T00:00:00`));
  const end = labelFormatter.format(new Date(`${to}T00:00:00`));

  return from === to ? start : `${start} – ${end}`;
}
