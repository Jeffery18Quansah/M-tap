"use client";

import { CaretRightIcon } from "@phosphor-icons/react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { MerchantModel } from "@/models/merchant";
import { merchantStatusDisplay } from "@/lib/status";
import StatusText from "@/components/status-text";
import { formatLocalPhone } from "@/lib/phone";
import { formatDate } from "@/lib/dates";

interface MerchantsTableInterface {
  merchants: MerchantModel[];
  onSelect: (merchant: MerchantModel) => void;
}

// The name is a real button (for keyboards); clicking anywhere on the row does the same thing.
export default function MerchantsTable({ merchants, onSelect }: MerchantsTableInterface) {
  return (
    <div className="rounded-[1.75rem] border bg-card px-2 py-1 sm:px-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Merchant</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Settlement number</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Terminals</TableHead>
            <TableHead className="hidden lg:table-cell">Registered</TableHead>
            <TableHead className="w-8">
              <span className="sr-only">Open</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {merchants.map((merchant) => (
            <TableRow key={merchant.id} className="cursor-pointer" onClick={() => onSelect(merchant)}>
              <TableCell className="py-3.5">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelect(merchant);
                  }}
                  className="rounded-md text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="block font-medium">{merchant.business_name}</span>
                  <span className="block font-mono text-xs text-muted-foreground">{merchant.merchant_code}</span>
                </button>
              </TableCell>
              <TableCell>
                <StatusText status={merchantStatusDisplay[merchant.status]} />
              </TableCell>
              <TableCell className="hidden tabular-nums md:table-cell">{formatLocalPhone(merchant.settlement_msisdn)}</TableCell>
              <TableCell className="hidden text-right tabular-nums sm:table-cell">{merchant.terminal_count}</TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">{formatDate(merchant.created_at)}</TableCell>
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
