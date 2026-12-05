"use client";

import { ArrowSquareOutIcon, CheckCircleIcon, WarningIcon } from "@phosphor-icons/react";

import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { findHealthIssues } from "@/lib/health";
import { ASYNQMON_URL } from "@/lib/config";
import FadeIn from "@/components/fade-in";
import { formatTime } from "@/lib/dates";
import { useTelemetry } from "@/hooks";

import TapsChartCard from "./taps-chart-card";
import HealthTiles from "./health-tiles";
import RiskBanner from "./risk-banner";
import QueuesCard from "./queues-card";

export default function OverviewView() {
  // hooks
  const { data: telemetry, isPending, isError, error, refetch } = useTelemetry();

  // variables
  const issues = telemetry ? findHealthIssues(telemetry) : [];
  // The backend's ASYNQMON_URL wins; NEXT_PUBLIC_ASYNQMON_URL is the fallback for local runs.
  const asynqmonUrl = telemetry?.asynqmon_url || ASYNQMON_URL;

  return (
    <>
      <FadeIn>
        <PageHeader
          title="Overview"
          description={
            telemetry
              ? `Switch health, refreshed every 10 seconds. Updated ${formatTime(telemetry.generated_at, true)}.`
              : "Switch health, refreshed every 10 seconds."
          }
          action={
            asynqmonUrl ? (
              <Button asChild variant="outline" size="lg" className="hidden bg-card sm:inline-flex">
                <a href={asynqmonUrl} target="_blank" rel="noreferrer">
                  Open Asynqmon
                  <ArrowSquareOutIcon data-icon="inline-end" />
                </a>
              </Button>
            ) : (
              <Button variant="outline" size="lg" className="hidden bg-card sm:inline-flex" disabled title="Set ASYNQMON_URL on the backend to enable">
                Asynqmon not set up
              </Button>
            )
          }
        />
      </FadeIn>

      <FadeIn delay={0.03}>
        <RiskBanner />
      </FadeIn>

      {isPending && (
        <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading telemetry">
          <Skeleton className="h-6 w-64" />
          <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-14 rounded-[1.75rem] sm:h-36" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-[1.75rem]" />
        </div>
      )}

      {isError && (
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage
            title="We couldn't load telemetry"
            description={getErrorMessage(error, "The switch didn't answer. Check the backend is running.")}
            onRetry={() => refetch()}
          />
        </div>
      )}

      {telemetry && (
        <>
          {/* Overall status in plain words, with an icon so it's not colour alone. */}
          <FadeIn delay={0.05}>
            <section aria-label="System status" role="status" className="flex items-start gap-3">
              {issues.length === 0 ? (
                <>
                  <CheckCircleIcon size={24} weight="fill" className="shrink-0 text-success" aria-hidden="true" />
                  <p className="font-medium">
                    <span className="text-success">All systems healthy.</span>{" "}
                    <span className="text-muted-foreground">Cache, database and queues are within limits.</span>
                  </p>
                </>
              ) : (
                <>
                  <WarningIcon size={24} weight="fill" className="shrink-0 text-warning" aria-hidden="true" />
                  <p className="font-medium">
                    <span className="text-warning">Needs attention:</span>{" "}
                    <span className="text-foreground">{issues.join(" · ")}</span>
                  </p>
                </>
              )}
            </section>
          </FadeIn>

          <FadeIn delay={0.08}>
            <HealthTiles telemetry={telemetry} />
          </FadeIn>

          <FadeIn delay={0.11} className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <TapsChartCard telemetry={telemetry} />
            <QueuesCard telemetry={telemetry} />
          </FadeIn>
        </>
      )}
    </>
  );
}
