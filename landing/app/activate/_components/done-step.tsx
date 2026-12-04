"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { formatTagUid, maskLocalPhone } from "@/lib/utils/mask-phone";
import { LINKING_FEE_TEXT } from "@/lib/networks";
import { appLinks } from "@/lib/app-links";

import { ghostButton, primaryButton } from "./styles";

interface DoneStepInterface {
  uid: string;
  phone_number: string;
}

export default function DoneStep({ uid, phone_number }: DoneStepInterface) {
  return (
    <div className="flex flex-col gap-8">
      <motion.span
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 18 }}
        className="flex size-16 items-center justify-center rounded-full bg-[#18C99A] text-white"
      >
        <Check className="size-8 stroke-[3]" aria-hidden="true" />
      </motion.span>

      <div>
        <h1 className="text-3xl leading-tight font-semibold tracking-[-0.01em] text-black sm:text-4xl">Your card is linked</h1>
        <p className="mt-3 text-base leading-7 text-neutral-600">
          <span className="font-mono font-semibold text-black">{formatTagUid(uid)}</span> now pays from{" "}
          <span className="font-semibold text-black tabular-nums">{maskLocalPhone(phone_number)}</span>. Tap it
          at any M-Tap counter and approve with your PIN.
        </p>
        <p className="mt-3 text-sm text-neutral-500">The {LINKING_FEE_TEXT} linking fee was paid.</p>
      </div>

      <div className="flex flex-col gap-2">
        <a href={appLinks.wallet} className={primaryButton}>
          Open M-Tap Wallet
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
        <Link href="/" className={ghostButton}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
