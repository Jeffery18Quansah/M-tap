"use client";

import { BankIcon, DeviceMobileIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { maskPayoutNumber, payoutMethodLabels } from "@/lib/payout-providers";
import type { PayoutAccountModel } from "@/models/payout";
import StatusText from "@/components/status-text";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { routes } from "@/routes";

interface PayoutCardInterface {
  account: PayoutAccountModel | null;
}

// Where the merchant's money is paid out (their Paystack subaccount).
export default function PayoutCard({ account }: PayoutCardInterface) {
  // PayoutGuard keeps merchants without a payout account off these pages, so this is just a safety net.
  if (!account) return null;

  const MethodIcon = account.method === "MOMO" ? DeviceMobileIcon : BankIcon;

  return (
    <section aria-labelledby="payouts-title" className="rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="payouts-title" className="text-xl font-bold tracking-tight">
            Payouts
          </h2>
          <p className="text-sm text-muted-foreground">Paid out automatically by Paystack.</p>
        </div>
        <StatusText
          status={account.subaccount_code ? { label: "Active", tone: "success" } : { label: "Awaiting approval", tone: "warning" }}
        />
      </div>

      <div className="mt-5 flex items-center gap-4 rounded-3xl bg-muted/60 p-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-card">
          <MethodIcon size={24} weight="duotone" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-heading font-bold">
            {account.provider_name}{" "}
            <span className="tabular-nums">{maskPayoutNumber(account.method, account.account_number)}</span>
          </p>
          <p className="truncate text-sm text-muted-foreground">{account.account_name}</p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div>
          <dt className="text-muted-foreground">Method</dt>
          <dd className="font-medium">{payoutMethodLabels[account.method]}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Last changed</dt>
          <dd className="font-medium">{formatDate(account.created_at)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">Paystack subaccount</dt>
          <dd className="font-mono text-xs font-medium leading-5">
            {account.subaccount_code ?? "Created once M-Tap approves your business"}
          </dd>
        </div>
      </dl>

      <Button asChild variant="outline" className="mt-6 w-full rounded-full">
        <Link href={routes.changePayout}>Change payout account</Link>
      </Button>
    </section>
  );
}
