"use client";

import { DeviceMobileIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";

import type { LinkingStatus } from "@/models/linking";
import ErrorMessage from "@/components/error-message";
import StepHeading from "@/components/step-heading";
import { LINKING_FEE_PESEWAS } from "@/lib/networks";
import { Button } from "@/components/ui/button";
import { formatPesewas } from "@/lib/money";
import { maskPhone } from "@/lib/phone";

const failures: Partial<Record<LinkingStatus, { title: string; description: string }>> = {
  DECLINED: {
    title: "The payment was declined",
    description: "The GH₵ 1.00 prompt was cancelled, so nothing was charged and the card isn't linked yet.",
  },
  INSUFFICIENT_FUNDS: {
    title: "Not enough money in your MoMo",
    description: "Top up at least GH₵ 1.00, then try again. Nothing was charged.",
  },
  TIMED_OUT: {
    title: "The prompt timed out",
    description: "We didn't get an answer in time, so nothing was charged. Try again and approve the prompt when it appears.",
  },
};

interface ApproveStepInterface {
  phone: string;
  status: LinkingStatus | undefined;
  loadErrorMessage?: string;
  onRetryLoad: () => void;
  onTryAgain: () => void;
  onChangeNumber: () => void;
}

export default function ApproveStep({ phone, status, loadErrorMessage, onRetryLoad, onTryAgain, onChangeNumber }: ApproveStepInterface) {
  // variables
  const failure = status ? failures[status] : undefined;

  if (loadErrorMessage) {
    return <ErrorMessage title="We lost track of the payment" description={loadErrorMessage} onRetry={onRetryLoad} />;
  }

  if (failure) {
    return (
      <div className="flex flex-col gap-7">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <WarningCircleIcon size={28} weight="duotone" aria-hidden="true" />
        </span>
        <StepHeading title={failure.title} description={failure.description} />
        <div className="flex flex-col gap-2">
          <Button size="lg" onClick={onTryAgain}>
            Try again
          </Button>
          <Button size="lg" variant="ghost" onClick={onChangeNumber}>
            Use a different number
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8" role="status">
      {/* A phone with a ring pulsing out of it while we wait for the PIN. */}
      <div className="relative flex size-20 items-center justify-center">
        <motion.span
          className="absolute inset-0 rounded-full bg-primary"
          animate={{ scale: [1, 1.45], opacity: [0.45, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
          aria-hidden="true"
        />
        <span className="relative flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <DeviceMobileIcon size={34} weight="duotone" aria-hidden="true" />
        </span>
      </div>

      <StepHeading
        title={`Approve ${formatPesewas(LINKING_FEE_PESEWAS)} on your phone`}
        description={
          <>
            A MoMo prompt is on its way to{" "}
            <span className="font-medium text-foreground tabular-nums">{maskPhone(phone)}</span>. Enter your PIN to
            approve it. Your tag is linked as soon as the payment goes through.
          </>
        }
      />

      <p className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
        No prompt after a minute? Check your network&apos;s &ldquo;pending approvals&rdquo; menu on your phone.
      </p>
    </div>
  );
}
