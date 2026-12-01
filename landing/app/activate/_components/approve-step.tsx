"use client";

import { AlertCircle, RotateCcw, Smartphone } from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";
import { motion } from "motion/react";

import type { LinkingStatus } from "@/models/linking";
import { maskLocalPhone } from "@/lib/utils/mask-phone";
import { getLinkingStatus } from "@/lib/linking-mock";
import { LINKING_FEE_TEXT } from "@/lib/networks";

import { ghostButton, primaryButton } from "./styles";
import StepHeading from "./step-heading";

const failures: Partial<Record<LinkingStatus, { title: string; description: string }>> = {
  DECLINED: {
    title: "The payment was declined",
    description: `The ${LINKING_FEE_TEXT} prompt was cancelled, so nothing was charged and the tag isn't linked yet.`,
  },
  INSUFFICIENT_FUNDS: {
    title: "Not enough money in your MoMo",
    description: `Top up at least ${LINKING_FEE_TEXT}, then try again. Nothing was charged.`,
  },
  TIMED_OUT: {
    title: "The prompt timed out",
    description: "We didn't get an answer in time, so nothing was charged. Try again and approve the prompt when it appears.",
  },
};

interface ApproveStepInterface {
  reference: string;
  phone_number: string;
  onLinked: () => void;
  onTryAgain: () => void;
  onChangeNumber: () => void;
}

// Checks every 2 seconds whether the customer approved the GH₵ 1.00 prompt.
export default function ApproveStep({ reference, phone_number, onLinked, onTryAgain, onChangeNumber }: ApproveStepInterface) {
  // state
  const [status, setStatus] = useState<LinkingStatus>("AWAITING_APPROVAL");
  const [loadError, setLoadError] = useState<string | null>(null);
  // Bumped by "Check again" to restart the checks after a connection error.
  const [checkRound, setCheckRound] = useState(0);

  // hooks
  // Always calls the latest onLinked without restarting the checks.
  const handleLinked = useEffectEvent(() => onLinked());

  // variables
  const failure = failures[status];

  // effect
  useEffect(() => {
    let isCancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const check = () => {
      getLinkingStatus(reference)
        .then((result) => {
          if (isCancelled) return;
          setStatus(result.status);
          if (result.status === "AWAITING_APPROVAL") timer = setTimeout(check, 2000);
          if (result.status === "LINKED") handleLinked();
        })
        .catch((error: unknown) => {
          if (!isCancelled) setLoadError(error instanceof Error ? error.message : "We couldn't check the payment.");
        });
    };

    check();

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [reference, checkRound]);

  if (loadError) {
    return (
      <div className="flex flex-col gap-8">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-state-danger-soft text-state-danger">
          <AlertCircle className="size-7" aria-hidden="true" />
        </span>
        <StepHeading title="We lost track of the payment" description={loadError} />
        <button
          type="button"
          onClick={() => {
            setLoadError(null);
            setCheckRound((round) => round + 1);
          }}
          className={primaryButton}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Check again
        </button>
      </div>
    );
  }

  if (failure) {
    return (
      <div className="flex flex-col gap-8">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-state-danger-soft text-state-danger">
          <AlertCircle className="size-7" aria-hidden="true" />
        </span>
        <StepHeading title={failure.title} description={failure.description} />
        <div className="flex flex-col gap-2">
          <button type="button" onClick={onTryAgain} className={primaryButton}>
            Try again
          </button>
          <button type="button" onClick={onChangeNumber} className={ghostButton}>
            Use a different number
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8" role="status">
      {/* A phone with a ring pulsing out of it while we wait for the PIN. */}
      <div className="relative flex size-20 items-center justify-center">
        <motion.span
          className="absolute inset-0 rounded-full bg-brand-yellow"
          animate={{ scale: [1, 1.45], opacity: [0.5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
          aria-hidden="true"
        />
        <span className="relative flex size-20 items-center justify-center rounded-full bg-brand-yellow text-black">
          <Smartphone className="size-8" aria-hidden="true" />
        </span>
      </div>

      <StepHeading
        title={`Approve ${LINKING_FEE_TEXT} on your phone`}
        description={
          <>
            A MoMo prompt is on its way to{" "}
            <span className="font-semibold text-black tabular-nums">{maskLocalPhone(phone_number)}</span>. Enter
            your PIN to approve it. Your tag is linked as soon as the payment goes through.
          </>
        }
      />

      <p className="rounded-2xl bg-neutral-50 px-4 py-3 text-sm leading-6 text-neutral-600">
        No prompt after a minute? Check your network&apos;s &ldquo;pending approvals&rdquo; menu on your phone.
      </p>
    </div>
  );
}
