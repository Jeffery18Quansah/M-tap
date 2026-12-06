"use client";

import FadeIn from "@/components/fade-in";
import { useTapStream } from "@/hooks";

import ConnectionBanner from "./connection-banner";
import SummaryTiles from "./summary-tiles";
import LiveHeader from "./live-header";
import TapStream from "./tap-stream";
import TodayChart from "./today-chart";

// The Live page. The stream is connected here, once, so the header,
// banner and list all share the same connection status.
export default function LiveView() {
  // hooks
  const streamStatus = useTapStream();

  return (
    <>
      <ConnectionBanner status={streamStatus} />
      <div className="flex flex-col gap-8 px-5 pt-4 pb-10 sm:px-8 lg:px-10 lg:pt-10">
        <FadeIn>
          <LiveHeader status={streamStatus} />
        </FadeIn>
        <FadeIn delay={0.05}>
          <SummaryTiles />
        </FadeIn>
        <FadeIn delay={0.08}>
          <TodayChart />
        </FadeIn>
        <FadeIn delay={0.1}>
          <TapStream />
        </FadeIn>
      </div>
    </>
  );
}
