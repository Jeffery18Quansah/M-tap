import type { TelemetryModel } from "@/models/telemetry";

// Simple thresholds for "needs attention". Placeholders until the infrastructure team sets real SLOs.
const LIMITS = {
  minHitRatePct: 95,
  maxLookupMs: 5,
  maxPoolUsage: 0.8,
  maxQueryMs: 25,
};

// Plain-language problems, or an empty list when everything looks healthy.
export function findHealthIssues(telemetry: TelemetryModel): string[] {
  const issues: string[] = [];
  const { redis, postgres, queues } = telemetry;

  if (redis.hit_rate_pct < LIMITS.minHitRatePct) issues.push(`Redis cache hit rate is low (${redis.hit_rate_pct}%)`);
  if (redis.avg_lookup_ms > LIMITS.maxLookupMs) issues.push(`Redis lookups are slow (${redis.avg_lookup_ms} ms)`);
  if (postgres.pool_active / postgres.pool_max > LIMITS.maxPoolUsage) {
    issues.push(`Postgres pool is nearly full (${postgres.pool_active} of ${postgres.pool_max})`);
  }
  if (postgres.avg_query_ms > LIMITS.maxQueryMs) issues.push(`Postgres queries are slow (${postgres.avg_query_ms} ms)`);

  queues
    .filter((queue) => queue.dead > 0)
    .forEach((queue) => issues.push(`${queue.name} queue has ${queue.dead} dead ${queue.dead === 1 ? "job" : "jobs"}`));

  return issues;
}
