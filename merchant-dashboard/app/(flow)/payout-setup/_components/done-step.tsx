"use client";

import { motion } from "motion/react";
import Link from "next/link";

import { maskPayoutNumber } from "@/lib/payout-providers";
import type { PayoutAccountModel } from "@/models/payout";
import SuccessCheck from "@/components/success-check";
import { Button } from "@/components/ui/button";
import { routes } from "@/routes";

interface DoneStepInterface {
  account: PayoutAccountModel;
  isChanging: boolean;
}

export default function DoneStep({ account, isChanging }: DoneStepInterface) {
  return (
    <div className="flex flex-col items-center text-center">
      <SuccessCheck />
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
        className="mt-6 flex w-full flex-col items-center"
      >
        <h1 className="text-3xl font-extrabold tracking-tight">{isChanging ? "Payout account updated" : "Payouts are set up"}</h1>
        <p className="mt-2 max-w-xs text-muted-foreground">
          Money from your taps will go to {account.provider_name}{" "}
          <span className="font-medium text-foreground tabular-nums">
            {maskPayoutNumber(account.method, account.account_number)}
          </span>
          .
        </p>
        {account.subaccount_code ? (
          <p className="mt-3 font-mono text-xs text-muted-foreground">Paystack subaccount {account.subaccount_code}</p>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">Payouts start once M-Tap approves your business.</p>
        )}

        <Button asChild size="lg" className="mt-10 w-full">
          <Link href={isChanging ? routes.account : routes.live}>{isChanging ? "Back to account" : "Go to my dashboard"}</Link>
        </Button>
      </motion.div>
    </div>
  );
}
