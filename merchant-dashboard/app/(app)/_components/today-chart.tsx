"use client";

import { useState } from "react";

import CollectedChart from "@/components/collected-chart";
import { toDateKey } from "@/lib/date-range";
import { useTodaysTaps } from "@/hooks";

// Today's takings hour by hour, kept up to date by the live stream.
export default function TodayChart() {
  // state
  const [today] = useState(() => toDateKey(new Date()));

  // hooks
  const { data: taps } = useTodaysTaps();

  return <CollectedChart range={{ from: today, to: today }} transactions={taps} />;
}
