"use client";

import type { TelemetryModel } from "@/models/telemetry";
import StatTile from "@/components/stat-tile";
import { formatNumber } from "@/lib/format";

interface HealthTilesInterface {
  telemetry: TelemetryModel;
}

// The headline numbers from the spec: Redis hit rate and lookup latency, the Postgres pool, and traffic.
export default function HealthTiles({ telemetry }: HealthTilesInterface) {
  // variables
  const { redis, postgres, taps_per_minute } = telemetry;
  const tapsLast30 = taps_per_minute.reduce((total, point) => total + point.count, 0);

  return (
    <section aria-label="Key numbers" className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      <StatTile label="Redis cache hit rate" value={`${redis.hit_rate_pct.toFixed(1)}%`} note={`${formatNumber(redis.keys)} tag keys cached`} />
      <StatTile label="Avg tag lookup" value={`${redis.avg_lookup_ms.toFixed(2)} ms`} note="Tag UID to customer, in Redis" />
      <StatTile
        label="Postgres pool in use"
        value={`${postgres.pool_active} / ${postgres.pool_max}`}
        note={`${postgres.pool_idle} idle · avg query ${postgres.avg_query_ms} ms`}
      />
      <StatTile label="Taps, last 30 min" value={formatNumber(tapsLast30)} note="Across all merchants" />
    </section>
  );
}
