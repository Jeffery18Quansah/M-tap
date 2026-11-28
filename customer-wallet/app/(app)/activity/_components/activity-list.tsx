"use client";

import { ReceiptIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";

import TransactionRow, { transactionGridClasses } from "@/components/transaction-row";
import type { TransactionModel } from "@/models/transaction";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { formatDayHeading } from "@/lib/dates";
import { useTransactions } from "@/hooks";
import { cn } from "@/lib/utils";

interface DayGroup {
  heading: string;
  items: TransactionModel[];
}

// Payments arrive newest first, so a new group starts whenever the day changes.
function groupByDay(transactions: TransactionModel[]): DayGroup[] {
  const groups: DayGroup[] = [];

  for (const transaction of transactions) {
    const heading = formatDayHeading(transaction.created_at);
    const lastGroup = groups.at(-1);

    if (lastGroup?.heading === heading) {
      lastGroup.items.push(transaction);
    } else {
      groups.push({ heading, items: [transaction] });
    }
  }

  return groups;
}

export default function ActivityList() {
  // hooks
  const { data, isPending, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useTransactions();

  // variables
  const transactions = data?.pages.flatMap((page) => page.items) ?? [];
  const groups = groupByDay(transactions);

  if (isPending) {
    return (
      <div className="flex flex-col gap-2 rounded-[1.75rem] border bg-card p-3" aria-busy="true" aria-label="Loading">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-14 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (isError && !isFetchNextPageError) {
    return (
      <div className="rounded-[1.75rem] border bg-card">
        <ErrorMessage description={getErrorMessage(error, "We couldn't load your activity.")} onRetry={() => refetch()} />
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="rounded-[1.75rem] border bg-card">
        <StateMessage
          icon={<ReceiptIcon size={24} aria-hidden="true" />}
          title="No payments yet"
          description="When you tap to pay, your receipts will show up here."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-[1.75rem] border bg-card p-2 sm:p-3">
        {/* Column titles for wider screens; on phones each row explains itself. */}
        <div
          className={cn(
            transactionGridClasses,
            "hidden px-3 pt-2 pb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase md:grid",
          )}
        >
          <span>Merchant</span>
          <span>Card</span>
          <span>Time</span>
          <span className="text-right">Amount</span>
        </div>

        {groups.map((group) => (
          <motion.section
            key={group.heading}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            aria-label={group.heading}
          >
            <h2 className="px-3 pt-4 pb-1 font-heading text-sm font-bold text-muted-foreground">{group.heading}</h2>
            {group.items.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} timeOnly />
            ))}
          </motion.section>
        ))}
      </div>

      {isFetchNextPageError && (
        <p role="alert" className="text-center text-sm text-destructive">
          {getErrorMessage(error, "We couldn't load more payments.")}
        </p>
      )}

      {hasNextPage ? (
        <Button
          variant="outline"
          size="lg"
          className="self-center bg-card px-10"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? "Loading…" : isFetchNextPageError ? "Try again" : "Load more"}
        </Button>
      ) : (
        <p className="text-center text-sm text-muted-foreground">That&apos;s everything.</p>
      )}
    </div>
  );
}
