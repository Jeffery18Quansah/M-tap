"use client";

import { StorefrontIcon } from "@phosphor-icons/react";

import type { TransactionModel } from "@/models/transaction";
import { settlementStateDisplay } from "@/lib/status";
import { formatDayAndTime, formatTime } from "@/lib/dates";
import { formatPesewas } from "@/lib/money";
import { maskUid } from "@/lib/token";
import { cn } from "@/lib/utils";

import StatusText from "./status-text";

// Phone: merchant + date on the left, amount on the right.
// Wider screens: separate Card and Date columns, like a file table.
export const transactionGridClasses = "grid grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[2fr_1fr_1.4fr_7.5rem]";

interface TransactionRowInterface {
  transaction: TransactionModel;
  // Use inside lists already grouped by day, where repeating the day is noise.
  timeOnly?: boolean;
}

export default function TransactionRow({ transaction, timeOnly = false }: TransactionRowInterface) {
  // variables
  const dateLabel = timeOnly ? formatTime(transaction.created_at) : formatDayAndTime(transaction.created_at);
  const isSettled = transaction.settlement_state === "SETTLED";
  const isFailed =
    transaction.settlement_state === "DECLINED" || transaction.settlement_state === "TIMEOUT";

  return (
    <div className={cn(transactionGridClasses, "rounded-2xl px-3 py-3 transition-colors hover:bg-muted/60")}>
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <StorefrontIcon size={20} weight="duotone" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium">{transaction.merchant_name}</p>
          <p className="truncate text-sm text-muted-foreground md:hidden">{dateLabel}</p>
        </div>
      </div>

      <p className="hidden text-sm text-muted-foreground tabular-nums md:block">{maskUid(transaction.tag_uid)}</p>
      <p className="hidden text-sm text-muted-foreground md:block">{dateLabel}</p>

      <div className="flex flex-col items-end">
        <p className={cn("font-semibold tabular-nums", isFailed && "text-muted-foreground line-through")}>
          {formatPesewas(transaction.amount_pesewas)}
        </p>
        {/* Paid is the normal case, so only unusual states get a label. */}
        {!isSettled && <StatusText status={settlementStateDisplay[transaction.settlement_state]} />}
      </div>
    </div>
  );
}
