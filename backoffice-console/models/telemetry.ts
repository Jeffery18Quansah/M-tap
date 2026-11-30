// GET /api/v1/admin/telemetry (spec; not deployed yet, so this shape is a mock).
// Covers what the spec lists: Redis cache, Neon Postgres pool, Asynq queue states.

export interface QueueStatsModel {
  name: string;
  active: number;
  pending: number;
  retry: number;
  dead: number;
}

export interface TapsPerMinuteModel {
  minute: string;
  count: number;
}

export interface TelemetryModel {
  generated_at: string;
  redis: {
    hit_rate_pct: number;
    avg_lookup_ms: number;
    keys: number;
    memory_used_mb: number;
    memory_max_mb: number;
  };
  postgres: {
    pool_active: number;
    pool_idle: number;
    pool_max: number;
    avg_query_ms: number;
  };
  queues: QueueStatsModel[];
  // Last 30 minutes of taps across the whole switch, oldest first.
  taps_per_minute: TapsPerMinuteModel[];
}
