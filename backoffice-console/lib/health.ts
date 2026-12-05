import type { TelemetryModel } from "@/models/telemetry";

// Simple thresholds for "needs attention". Placeholders until the infrastructure team sets real SLOs.
const LIMITS = {
  minHitRatePct: 95,
  maxPingMs: 5,
  maxPoolUsage: 0.8,
  maxAcquireMs: 25,
};

// Plain-language problems, or an empty list when everything looks healthy.
export function findHealthIssues(telemetry: TelemetryModel): string[] {
  const issues: string[] = [];
  const { redis, postgres, queues } = telemetry;

  if (!redis.connected) {
    issues.push("Redis isn't answering");
  } else {
    if (redis.hit_rate_pct !== null && redis.hit_rate_pct < LIMITS.minHitRatePct) {
      issues.push(`Redis cache hit rate is low (${redis.hit_rate_pct.toFixed(1)}%)`);
    }
    if (redis.ping_ms > LIMITS.maxPingMs) issues.push(`Redis is slow to answer (${redis.ping_ms.toFixed(1)} ms)`);
  }
  if (postgres.pool_max > 0 && postgres.pool_active / postgres.pool_max > LIMITS.maxPoolUsage) {
    issues.push(`Postgres pool is nearly full (${postgres.pool_active} of ${postgres.pool_max})`);
  }
  if (postgres.avg_acquire_ms > LIMITS.maxAcquireMs) {
    issues.push(`Queries are waiting for a Postgres connection (${postgres.avg_acquire_ms} ms on average)`);
  }

  queues
    .filter((queue) => queue.dead > 0)
    .forEach((queue) => issues.push(`${queue.name} queue has ${queue.dead} dead ${queue.dead === 1 ? "job" : "jobs"}`));

  return issues;
}
