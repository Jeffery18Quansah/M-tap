"use client";

import { CaretRightIcon } from "@phosphor-icons/react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { isOnline, offlineDisplay, onlineDisplay, terminalStatusDisplay } from "@/lib/status";
import type { TerminalModel } from "@/models/terminal";
import { formatDate, formatLastSeen } from "@/lib/dates";
import StatusText from "@/components/status-text";

interface TerminalsTableInterface {
  terminals: TerminalModel[];
  now: number;
  onSelect: (terminal: TerminalModel) => void;
}

export default function TerminalsTable({ terminals, now, onSelect }: TerminalsTableInterface) {
  return (
    <div className="rounded-[1.75rem] border bg-card px-2 py-1 sm:px-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Terminal</TableHead>
            <TableHead className="hidden md:table-cell">Merchant</TableHead>
            <TableHead>Connection</TableHead>
            <TableHead className="hidden lg:table-cell">Last heartbeat</TableHead>
            <TableHead className="hidden sm:table-cell">Signing key</TableHead>
            <TableHead className="w-8">
              <span className="sr-only">Open</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {terminals.map((terminal) => (
            <TableRow key={terminal.id} className="cursor-pointer" onClick={() => onSelect(terminal)}>
              <TableCell className="py-3.5">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelect(terminal);
                  }}
                  className="rounded-md text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="block font-mono font-semibold">{terminal.terminal_identifier}</span>
                  <span className="block font-mono text-xs text-muted-foreground">{terminal.hardware_mac ?? "No MAC address"}</span>
                </button>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <span className="block font-medium">{terminal.business_name}</span>
                <span className="block font-mono text-xs text-muted-foreground">{terminal.merchant_code}</span>
              </TableCell>
              <TableCell>
                <StatusText
                  status={terminalStatusDisplay[terminal.status] ?? (isOnline(terminal, now) ? onlineDisplay : offlineDisplay)}
                />
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {terminal.last_heartbeat ? formatLastSeen(terminal.last_heartbeat, now) : "Never"}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <span className="block font-medium tabular-nums">Version {terminal.key_version}</span>
                {terminal.key_rotated_at && (
                  <span className="block text-xs text-muted-foreground">Since {formatDate(terminal.key_rotated_at)}</span>
                )}
              </TableCell>
              <TableCell>
                <CaretRightIcon size={16} className="text-muted-foreground" aria-hidden="true" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
