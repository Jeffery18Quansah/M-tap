"use client";

import { ReceiptIcon } from "@phosphor-icons/react";
import Link from "next/link";

import TransactionRow, { transactionGridClasses } from "@/components/transaction-row";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecentTransactions } from "@/hooks";
import { getErrorMessage } from "@/lib/api-error";
import { routes } from "@/routes";
import { cn } from "@/lib/utils";

import SectionHeader from "./section-header";

export default function RecentActivity() {
  // hooks
  const { data, isPending, isError, error, refetch } = useRecentTransactions();

  return (
    <section>
      <SectionHeader
        title="Recent activity"
        action={
          <Link href={routes.activity} className="text-sm font-medium underline-offset-4 hover:underline">
            See all
          </Link>
        }
      />

      <div className="rounded-[1.75rem] border bg-card p-2 sm:p-3">
        {isPending && (
          <div className="flex flex-col gap-1 p-1" aria-busy="true" aria-label="Loading">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-14 rounded-2xl" />
            ))}
          </div>
        )}

        {isError && (
          <ErrorMessage
            description={getErrorMessage(error, "We couldn't load your activity.")}
            onRetry={() => refetch()}
          />
        )}

        {data?.items.length === 0 && (
          <StateMessage
            icon={<ReceiptIcon size={24} aria-hidden="true" />}
            title="No payments yet"
            description="Your taps will show up here."
          />
        )}

        {data && data.items.length > 0 && (
          <>
            <div
              className={cn(
                transactionGridClasses,
                "hidden px-3 pt-2 pb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase md:grid",
              )}
            >
              <span>Merchant</span>
              <span>Card</span>
              <span>Date</span>
              <span className="text-right">Amount</span>
            </div>
            {data.items.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </>
        )}
      </div>
    </section>
  );
}
