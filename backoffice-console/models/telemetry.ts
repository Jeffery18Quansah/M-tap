// GET /admin/telemetry, reshaped by services/operations.ts into the numbers the Overview shows.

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
  asynqmon_url: string;
  redis: {
    connected: boolean;
    // null until Redis has served any lookups since it started.
    hit_rate_pct: number | null;
    ping_ms: number;
    keys: number;
    memory_used_mb: number;
    // null when Redis has no memory limit set.
    memory_max_mb: number | null;
  };
  postgres: {
    pool_active: number;
    pool_idle: number;
    pool_max: number;
    // Average time a query waited for a free connection since the server started.
    avg_acquire_ms: number;
  };
  queues: QueueStatsModel[];
  // Last 30 minutes of taps across the whole switch, oldest first.
  taps_per_minute: TapsPerMinuteModel[];
}

// The raw response.
export interface TelemetryApiModel {
  timestamp: string;
  asynqmon_url: string;
  redis: {
    connected: boolean;
    ping_latency_us: number;
    keyspace_hits: number;
    keyspace_misses: number;
    hit_rate_bps: number;
    used_memory_bytes: number;
    max_memory_bytes: number;
    keys: number;
  };
  postgres_pool: {
    total_conns: number;
    acquired_conns: number;
    idle_conns: number;
    max_conns: number;
    acquire_count: number;
    acquire_duration_ms: number;
  };
  queues: {
    queue: string;
    active: number;
    pending: number;
    retry: number;
    dead_letter: number;
  }[];
  velocity_alerts: {
    tag_uid: string;
    token_type: string;
    customer_phone?: string;
    failed_prompt_count: number;
    updated_at: string;
  }[];
  taps_per_minute: TapsPerMinuteModel[];
}
