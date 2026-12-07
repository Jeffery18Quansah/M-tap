"use client";

import CollectedChart from "@/components/collected-chart";
import type { DateRangeModel } from "@/models/report";
import { useTransactionsInRange } from "@/hooks";

// Takings by day for a past period (today's own chart follows the live stream instead).
export default function PeriodChart({ range }: { range: DateRangeModel }) {
  // hooks
  const { data: taps } = useTransactionsInRange(range, true);

  return <CollectedChart range={range} transactions={taps} />;
}
