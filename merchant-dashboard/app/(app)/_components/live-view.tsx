"use client";

import { useState } from "react";

import FadeIn from "@/components/fade-in";
import { getLivePeriodRange, type LivePeriod } from "@/lib/date-range";
import { useTapStream } from "@/hooks";

import ConnectionBanner from "./connection-banner";
import SummaryTiles from "./summary-tiles";
import LiveHeader from "./live-header";
import TapStream from "./tap-stream";
import TodayChart from "./today-chart";
import PeriodChart from "./period-chart";
import PeriodSwitch from "./period-switch";

// The Live page. The stream is connected here, once, so the header,
// banner and list all share the same connection status. The totals and chart
// can look back over past days; the tap list below stays on today.
export default function LiveView() {
  // state
  // "Today" for the whole visit, so periods don't shift if the page stays open past midnight.
  const [today] = useState(() => new Date());
  const [period, setPeriod] = useState<LivePeriod>("today");

  // hooks
  const streamStatus = useTapStream();

  // variables
  const range = getLivePeriodRange(period, today);

  return (
    <>
      <ConnectionBanner status={streamStatus} />
      <div className="flex flex-col gap-8 px-5 pt-4 pb-10 sm:px-8 lg:px-10 lg:pt-10">
        <FadeIn>
          <LiveHeader status={streamStatus} />
        </FadeIn>
        <FadeIn delay={0.05} className="flex flex-col gap-4">
          <PeriodSwitch value={period} onChange={setPeriod} />
          <SummaryTiles period={period} range={range} />
        </FadeIn>
        <FadeIn delay={0.08}>
          {period === "today" ? <TodayChart /> : <PeriodChart range={range} />}
        </FadeIn>
        <FadeIn delay={0.1}>
          <TapStream />
        </FadeIn>
      </div>
    </>
  );
}
