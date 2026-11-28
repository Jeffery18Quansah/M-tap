"use client";

import { StorefrontIcon } from "@phosphor-icons/react";

import type { CheckoutIntentModel } from "@/models/checkout";
import { maskUid, tokenTypeLabels } from "@/lib/token";
import { Button } from "@/components/ui/button";
import type { TokenModel } from "@/models/token";
import { formatPesewas } from "@/lib/money";

interface ReviewStepInterface {
  intent: CheckoutIntentModel;
  token: TokenModel;
  isPaying: boolean;
  errorMessage?: string;
  onPay: () => void;
}

export default function ReviewStep({ intent, token, isPaying, errorMessage, onPay }: ReviewStepInterface) {
  // variables
  const amount = formatPesewas(intent.amount_pesewas);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <StorefrontIcon size={30} weight="duotone" aria-hidden="true" />
        </span>
        <p className="mt-4 text-muted-foreground">Pay {intent.merchant_name}</p>
        <p className="mt-1 font-heading text-5xl font-extrabold tracking-tight tabular-nums">{amount}</p>
      </div>

      <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
        <div className="flex justify-between py-4">
          <dt className="text-muted-foreground">Counter</dt>
          <dd className="font-semibold">{intent.terminal_id}</dd>
        </div>
        <div className="flex justify-between py-4">
          <dt className="text-muted-foreground">Pay with</dt>
          <dd className="font-semibold tabular-nums">
            {tokenTypeLabels[token.token_type]} {maskUid(token.tag_uid)}
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-3">
        {errorMessage && (
          <p role="alert" className="text-center text-sm text-destructive">
            {errorMessage}
          </p>
        )}
        <Button size="lg" onClick={onPay} disabled={isPaying}>
          {isPaying ? "Starting payment…" : `Pay ${amount}`}
        </Button>
        <p className="text-center text-sm text-muted-foreground">You&apos;ll confirm with your mobile money PIN.</p>
      </div>
    </div>
  );
}
