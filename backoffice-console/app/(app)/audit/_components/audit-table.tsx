"use client";

import { CaretRightIcon } from "@phosphor-icons/react";
import { Fragment, useState } from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AuditLogModel } from "@/models/audit";
import { formatDayAndTime } from "@/lib/dates";
import { humanise } from "@/lib/audit";
import { cn } from "@/lib/utils";

interface AuditTableInterface {
  entries: AuditLogModel[];
}

// Dense on purpose: staff scan many rows. Each row opens to show its raw metadata.
export default function AuditTable({ entries }: AuditTableInterface) {
  // state
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  // functions
  const toggle = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current);

      if (next.has(id)) next.delete(id);
      else next.add(id);

      return next;
    });
  };

  return (
    <div className="w-full rounded-[1.75rem] border bg-card px-2 py-1 sm:px-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Action</TableHead>
            <TableHead>Entity</TableHead>
            <TableHead className="hidden md:table-cell">Actor</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => {
            const isOpen = openIds.has(entry.id);
            const detailsId = `audit-details-${entry.id}`;

            return (
              <Fragment key={entry.id}>
                <TableRow className={cn("cursor-pointer", isOpen && "border-b-0")} onClick={() => toggle(entry.id)}>
                  <TableCell className="py-3">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={detailsId}
                      onClick={(event) => {
                        event.stopPropagation();
                        toggle(entry.id);
                      }}
                      className="flex items-center gap-2 rounded-md text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <CaretRightIcon
                        size={14}
                        weight="bold"
                        className={cn("shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90")}
                        aria-hidden="true"
                      />
                      <span>
                        <span className="block font-medium">{humanise(entry.action)}</span>
                        {/* On phones the time sits under the action instead of in its own column. */}
                        <span className="block text-xs text-muted-foreground sm:hidden">{formatDayAndTime(entry.created_at)}</span>
                      </span>
                    </button>
                  </TableCell>
                  <TableCell>
                    <span className="block text-xs text-muted-foreground">{humanise(entry.entity_type)}</span>
                    <span className="block max-w-48 truncate font-mono text-xs font-medium">{entry.entity_id}</span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="block text-xs text-muted-foreground">{humanise(entry.actor_type)}</span>
                    <span className="block max-w-56 truncate font-mono text-xs">{entry.actor_label ?? entry.actor_id ?? "—"}</span>
                  </TableCell>
                  <TableCell className="hidden text-right text-muted-foreground tabular-nums sm:table-cell">
                    {formatDayAndTime(entry.created_at)}
                  </TableCell>
                </TableRow>

                {isOpen && (
                  <TableRow id={detailsId} className="hover:bg-transparent">
                    <TableCell colSpan={4} className="pt-0 pb-4 whitespace-normal">
                      {/* The actor isn't a column on phones, so repeat it here. */}
                      <p className="mb-2 text-xs text-muted-foreground md:hidden">
                        By {humanise(entry.actor_type).toLowerCase()}{" "}
                        <span className="font-mono">{entry.actor_label ?? entry.actor_id ?? ""}</span>
                      </p>
                      <pre className="overflow-x-auto rounded-2xl bg-muted p-4 font-mono text-xs leading-5">
                        {JSON.stringify(entry.metadata, null, 2)}
                      </pre>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
