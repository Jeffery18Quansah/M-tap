"use client";

import { maskPayoutNumber, payoutMethodLabels, providerName } from "@/lib/payout-providers";
import type { ResolvePayoutPayload } from "@/models/payout";
import { useBankProviders } from "@/hooks/use-payouts";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";

interface ConfirmStepInterface {
  details: ResolvePayoutPayload;
  accountName: string;
  businessName: string;
  isCreating: boolean;
  errorMessage?: string;
  onConfirm: () => void;
  onEdit: () => void;
}

export default function ConfirmStep({
  details,
  accountName,
  businessName,
  isCreating,
  errorMessage,
  onConfirm,
  onEdit,
}: ConfirmStepInterface) {
  // hooks
  const banks = useBankProviders();

  return (
    <div className="flex flex-col gap-7">
      <StepHeading
        title="Is this the right account?"
        description="Check the name. Payouts will only go to this account. We'll text you a code to confirm."
      />

      {/* The name from the bank or network, shown big so it's easy to check. */}
      <div className="rounded-3xl bg-accent p-5">
        <p className="text-sm text-accent-foreground/70">Name on the account</p>
        <p className="mt-1 font-heading text-2xl font-extrabold tracking-tight">{accountName}</p>
      </div>

      <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
        <div className="flex justify-between gap-4 py-4">
          <dt className="text-muted-foreground">Paid to</dt>
          <dd className="text-right font-semibold">
            {payoutMethodLabels[details.method]} · {providerName(details.method, details.provider_code, banks)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 py-4">
          <dt className="text-muted-foreground">{details.method === "MOMO" ? "Number" : "Account"}</dt>
          <dd className="font-semibold tabular-nums">{maskPayoutNumber(details.method, details.account_number)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-4">
          <dt className="text-muted-foreground">Business</dt>
          <dd className="font-semibold">{businessName}</dd>
        </div>
      </dl>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Button size="lg" onClick={onConfirm} disabled={isCreating}>
          {isCreating ? "Sending a code…" : "Yes, use this account"}
        </Button>
        <Button size="lg" variant="ghost" onClick={onEdit} disabled={isCreating}>
          Change details
        </Button>
      </div>
    </div>
  );
}
