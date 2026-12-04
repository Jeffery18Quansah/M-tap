"use client";

import { PackageIcon } from "@phosphor-icons/react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-error";
import { formatDayAndTime } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { useTokenBatches } from "@/hooks";

export default function BatchesTable() {
  // hooks
  const { data: batches, isPending, isError, error, refetch } = useTokenBatches();

  return (
    <section aria-labelledby="batches-title" className="rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div className="mb-4">
        <h2 id="batches-title" className="text-xl font-bold tracking-tight">
          Batch history
        </h2>
        <p className="text-sm text-muted-foreground">The 20 most recent factory uploads, newest first.</p>
      </div>

      {isPending && <Skeleton className="h-48 rounded-2xl" aria-busy="true" aria-label="Loading batches" />}

      {isError && (
        <ErrorMessage description={getErrorMessage(error, "We couldn't load the batches.")} onRetry={() => refetch()} />
      )}

      {batches?.length === 0 && (
        <StateMessage
          icon={<PackageIcon size={24} aria-hidden="true" />}
          title="No batches yet"
          description="Upload the first factory CSV to add tags to the inventory."
        />
      )}

      {batches && batches.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Batch</TableHead>
              <TableHead className="hidden sm:table-cell">Uploaded</TableHead>
              <TableHead className="hidden md:table-cell">By</TableHead>
              <TableHead className="text-right">Added</TableHead>
              <TableHead className="text-right">Skipped</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batches.map((batch) => (
              <TableRow key={batch.id}>
                <TableCell className="max-w-56 truncate py-3.5 font-mono text-xs font-semibold">{batch.file_name}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDayAndTime(batch.uploaded_at)}</TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">{batch.uploaded_by}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{formatNumber(batch.accepted)}</TableCell>
                <TableCell className="text-right text-muted-foreground tabular-nums">{formatNumber(batch.skipped)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
