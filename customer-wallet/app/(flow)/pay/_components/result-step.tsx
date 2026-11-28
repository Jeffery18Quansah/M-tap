"use client";

import { XIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";

import type { SettlementState } from "@/models/transaction";
import type { CheckoutIntentModel } from "@/models/checkout";
import SuccessCheck from "@/components/success-check";
import { Button } from "@/components/ui/button";
import { formatPesewas } from "@/lib/money";
import { routes } from "@/routes";

interface ResultStepInterface {
  intent: CheckoutIntentModel;
  state: SettlementState;
  onTryAgain: () => void;
}

export default function ResultStep({ intent, state, onTryAgain }: ResultStepInterface) {
  // variables
  const isPaid = state === "SETTLED";
  const amount = formatPesewas(intent.amount_pesewas);

  return (
    <div className="flex flex-col items-center text-center">
      {isPaid ? (
        <SuccessCheck />
      ) : (
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="flex size-24 items-center justify-center rounded-full bg-destructive-soft text-destructive"
        >
          <XIcon size={42} weight="bold" aria-hidden="true" />
        </motion.span>
      )}

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
        className="mt-6 flex w-full flex-col items-center"
      >
        <h1 className="text-3xl font-extrabold tracking-tight">
          {isPaid ? "Payment complete" : "Payment didn't go through"}
        </h1>
        <p className="mt-2 max-w-xs text-muted-foreground">
          {isPaid ? (
            <>
              <span className="font-semibold text-foreground tabular-nums">{amount}</span> paid to{" "}
              {intent.merchant_name}.
            </>
          ) : state === "TIMEOUT" ? (
            "The PIN prompt expired before it was approved. You haven't been charged."
          ) : (
            "Your mobile money provider declined it. You haven't been charged."
          )}
        </p>

        <div className="mt-10 flex w-full flex-col gap-2">
          {isPaid ? (
            <>
              <Button asChild size="lg">
                <Link href={routes.home}>Done</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href={routes.activity}>View activity</Link>
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" onClick={onTryAgain}>
                Try again
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href={routes.home}>Cancel</Link>
              </Button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
