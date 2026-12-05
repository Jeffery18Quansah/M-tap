"use client";

import { motion } from "motion/react";
import Link from "next/link";

import SuccessCheck from "@/components/success-check";
import { LINKING_FEE_PESEWAS } from "@/lib/networks";
import { Button } from "@/components/ui/button";
import { formatPesewas } from "@/lib/money";
import { maskPhone } from "@/lib/phone";
import { maskUid } from "@/lib/token";
import { routes } from "@/routes";

interface DoneStepInterface {
  uid: string;
  phone: string;
  // First-time customers aren't signed in yet; approving the GH₵ 1.00 prompt doesn't sign anyone in,
  // so they confirm their number with an SMS code next.
  isFirstTag: boolean;
}

export default function DoneStep({ uid, phone, isFirstTag }: DoneStepInterface) {
  return (
    <div className="flex flex-col items-center text-center">
      <SuccessCheck />
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
        className="mt-6 flex w-full flex-col items-center"
      >
        <h1 className="text-3xl font-extrabold tracking-tight">Your tag is linked</h1>
        <p className="mt-2 max-w-xs text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">{maskUid(uid)}</span> now pays from{" "}
          <span className="font-medium text-foreground tabular-nums">{maskPhone(phone)}</span>. Tap it at any M-Tap
          counter.
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          The {formatPesewas(LINKING_FEE_PESEWAS)} linking fee was paid.
        </p>
        <div className="mt-10 flex w-full flex-col gap-2">
          {isFirstTag ? (
            <Button asChild size="lg">
              <Link href={routes.login}>Sign in to my wallet</Link>
            </Button>
          ) : (
            <>
              <Button asChild size="lg">
                <Link href={routes.cards}>View my cards</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href={routes.home}>Back to home</Link>
              </Button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
