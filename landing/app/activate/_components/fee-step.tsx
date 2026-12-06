"use client";

import { useState } from "react";

import { LINKING_FEE_TEXT, networkLabel } from "@/lib/networks";
import { formatTagUid, maskLocalPhone } from "@/lib/utils/mask-phone";

import { primaryButton } from "./styles";
import type { LinkDetails } from "./number-step";
import StepHeading from "./step-heading";

const whatHappens = [
  "Some numbers first get a 6-digit code from Paystack by SMS. If you do, type it here.",
  `A MoMo prompt for ${LINKING_FEE_TEXT} pops up on your phone. Approve it with your PIN.`,
];

interface FeeStepInterface {
  uid: string;
  details: LinkDetails;
  isStarting: boolean;
  errorMessage: string | null;
  onConfirm: () => void;
}

// Explains the GH₵ 1.00 before anything is charged, and asks the customer to agree to it.
export default function FeeStep({ uid, details, isStarting, errorMessage, onConfirm }: FeeStepInterface) {
  // state
  const [hasAgreed, setHasAgreed] = useState(false);

  // variables
  const maskedPhone = maskLocalPhone(details.phone_number);

  return (
    <div className="flex flex-col gap-8">
      <StepHeading
        title={`Pay ${LINKING_FEE_TEXT} to link`}
        description="Paying a small amount from this number is how we know it's really yours. It also confirms the number can receive MoMo prompts when you tap to pay."
      />

      <div className="rounded-3xl bg-brand-yellow p-6">
        <p className="text-sm font-medium text-black/70">One-off linking fee</p>
        <p className="mt-1 text-5xl font-semibold tracking-tight text-black tabular-nums">{LINKING_FEE_TEXT}</p>
        <p className="mt-2 text-sm text-black/75">Charged once for this card. It isn&apos;t refunded.</p>
      </div>

      <dl className="divide-y divide-neutral-100 rounded-3xl border border-neutral-200 px-5 text-sm">
        <div className="flex items-center justify-between py-3.5">
          <dt className="text-neutral-500">Card</dt>
          <dd className="font-mono font-semibold text-black">{formatTagUid(uid)}</dd>
        </div>
        <div className="flex items-center justify-between py-3.5">
          <dt className="text-neutral-500">Paid from</dt>
          <dd className="font-semibold text-black tabular-nums">{maskedPhone}</dd>
        </div>
        <div className="flex items-center justify-between py-3.5">
          <dt className="text-neutral-500">Network</dt>
          <dd className="font-semibold text-black">{networkLabel(details.network)}</dd>
        </div>
      </dl>

      <div>
        <p className="text-sm font-semibold text-black">What happens next</p>
        <ol className="mt-3 flex flex-col gap-3">
          {whatHappens.map((item, index) => (
            <li key={item} className="flex gap-3 text-sm leading-6 text-neutral-600">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-black">
                {index + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-black">
        <input
          type="checkbox"
          checked={hasAgreed}
          onChange={(event) => setHasAgreed(event.target.checked)}
          className="mt-1 size-5 shrink-0 accent-black"
        />
        <span>
          I agree to pay a one-off, non-refundable {LINKING_FEE_TEXT} from {maskedPhone} to link this card, and I accept the{" "}
          <a href="/terms" target="_blank" rel="noopener" className="underline">
            terms of use
          </a>{" "}
          and{" "}
          <a href="/privacy" target="_blank" rel="noopener" className="underline">
            privacy policy
          </a>
          .
        </span>
      </label>

      {errorMessage && (
        <p role="alert" className="rounded-2xl bg-state-danger-soft px-4 py-3 text-sm text-state-danger">
          {errorMessage}
        </p>
      )}

      <button type="button" onClick={onConfirm} disabled={!hasAgreed || isStarting} className={primaryButton}>
        {isStarting ? "Starting…" : `Pay ${LINKING_FEE_TEXT} and link`}
      </button>
    </div>
  );
}
