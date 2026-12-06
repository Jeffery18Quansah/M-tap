"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TelemetryModel } from "@/models/telemetry";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface QueuesCardInterface {
  telemetry: TelemetryModel;
}

// Asynq queue states from the spec: active, pending, retry and dead-letter, per queue.
export default function QueuesCard({ telemetry }: QueuesCardInterface) {
  // variables
  const { redis } = telemetry;
  const memory =
    redis.memory_max_mb === null
      ? `${redis.memory_used_mb} MB (no limit set)`
      : `${redis.memory_used_mb} / ${redis.memory_max_mb} MB (${Math.round((redis.memory_used_mb / redis.memory_max_mb) * 100)}%)`;

  return (
    <section aria-labelledby="queues-title" className="flex flex-col gap-6 rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div>
        <h2 id="queues-title" className="text-xl font-bold tracking-tight">
          Asynq queues
        </h2>
        <p className="text-sm text-muted-foreground">Jobs right now. Dead jobs need someone to look at them.</p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Queue</TableHead>
            <TableHead className="text-right">Active</TableHead>
            <TableHead className="text-right">Pending</TableHead>
            <TableHead className="text-right">Retry</TableHead>
            <TableHead className="text-right">Dead</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {telemetry.queues.map((queue) => (
            <TableRow key={queue.name}>
              <TableCell className="font-medium">{queue.name}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(queue.active)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatNumber(queue.pending)}</TableCell>
              <TableCell className={cn("text-right tabular-nums", queue.retry > 0 && "text-warning")}>{queue.retry}</TableCell>
              <TableCell className={cn("text-right tabular-nums", queue.dead > 0 && "font-semibold text-destructive")}>
                {queue.dead}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <dl className="mt-auto grid grid-cols-2 gap-4 border-t pt-5 text-sm">
        <div>
          <dt className="text-muted-foreground">Redis memory</dt>
          <dd className="font-medium tabular-nums">{memory}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Postgres pool</dt>
          <dd className="font-medium tabular-nums">
            {telemetry.postgres.pool_active} active · {telemetry.postgres.pool_idle} idle
          </dd>
        </div>
      </dl>
    </section>
  );
}
