"use client";

import { useState } from "react";

import { LINKING_FEE_PESEWAS, networkLabel } from "@/lib/networks";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { formatPesewas } from "@/lib/money";
import { maskPhone } from "@/lib/phone";
import { maskUid } from "@/lib/token";

import type { LinkDetails } from "./number-step";

const whatHappens = [
  "Paystack texts you a 6-digit code.",
  "You type the code here.",
  "A MoMo prompt for GH₵ 1.00 pops up on your phone. Approve it with your PIN.",
];

interface FeeStepInterface {
  uid: string;
  details: LinkDetails;
  isStarting: boolean;
  errorMessage?: string;
  onConfirm: () => void;
}

// Explains the GH₵ 1.00 before anything is charged, and asks the customer to agree to it.
export default function FeeStep({ uid, details, isStarting, errorMessage, onConfirm }: FeeStepInterface) {
  // state
  const [hasAgreed, setHasAgreed] = useState(false);

  // variables
  const fee = formatPesewas(LINKING_FEE_PESEWAS);

  return (
    <div className="flex flex-col gap-7">
      <StepHeading
        title={`Pay ${fee} to link`}
        description="Paying a small amount from this number is how we know it's really yours. It also confirms the number can receive MoMo prompts when you tap to pay."
      />

      <div className="rounded-3xl bg-accent p-5">
        <p className="text-sm text-accent-foreground/70">One-off linking fee</p>
        <p className="mt-1 font-heading text-4xl font-bold tracking-tight tabular-nums">{fee}</p>
        <p className="mt-2 text-sm text-accent-foreground/80">Charged once for this tag. It isn&apos;t refunded.</p>
      </div>

      <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
        <div className="flex items-center justify-between py-3.5">
          <dt className="text-muted-foreground">Tag</dt>
          <dd className="font-semibold tabular-nums">{maskUid(uid)}</dd>
        </div>
        <div className="flex items-center justify-between py-3.5">
          <dt className="text-muted-foreground">Paid from</dt>
          <dd className="font-semibold tabular-nums">{maskPhone(details.phone_number)}</dd>
        </div>
        <div className="flex items-center justify-between py-3.5">
          <dt className="text-muted-foreground">Network</dt>
          <dd className="font-semibold">{networkLabel(details.network)}</dd>
        </div>
      </dl>

      <div>
        <p className="text-sm font-semibold">What happens next</p>
        <ol className="mt-3 flex flex-col gap-3">
          {whatHappens.map((item, index) => (
            <li key={item} className="flex gap-3 text-sm text-muted-foreground">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                {index + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={hasAgreed}
          onChange={(event) => setHasAgreed(event.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-foreground"
        />
        <span>
          I agree to pay a one-off, non-refundable {fee} from {maskPhone(details.phone_number)} to link this tag.
        </span>
      </label>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <Button size="lg" onClick={onConfirm} disabled={!hasAgreed || isStarting}>
        {isStarting ? "Starting…" : `Pay ${fee} and link`}
      </Button>
    </div>
  );
}
