"use client";

import { ArrowRightIcon, ShieldWarningIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { formatLastSeen } from "@/lib/dates";
import { useAlerts, useNow } from "@/hooks";
import { routes } from "@/routes";

// The spec's "Risk & Velocity Alerts Banner": shows only when tags have been auto-frozen.
export default function RiskBanner() {
  // hooks
  const { data: alerts } = useAlerts();
  const now = useNow();

  if (!alerts || alerts.length === 0) return null;

  // variables
  const newest = [...alerts].sort((a, b) => b.triggered_at.localeCompare(a.triggered_at))[0];

  return (
    <section
      aria-label="Risk alerts"
      className="flex flex-col gap-4 rounded-[1.75rem] bg-warning-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-card text-warning">
          <ShieldWarningIcon size={26} weight="duotone" aria-hidden="true" />
        </span>
        <div>
          <p className="font-heading text-lg font-bold">
            {alerts.length} {alerts.length === 1 ? "tag was" : "tags were"} frozen by velocity rules
          </p>
          <p className="text-sm text-muted-foreground">
            Newest {formatLastSeen(newest.triggered_at, now).toLowerCase()} at {newest.business_name}. Each needs a
            review before it can be unfrozen.
          </p>
        </div>
      </div>
      <Link
        href={routes.risk}
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:self-auto"
      >
        Review alerts
        <ArrowRightIcon size={16} aria-hidden="true" />
      </Link>
    </section>
  );
}
