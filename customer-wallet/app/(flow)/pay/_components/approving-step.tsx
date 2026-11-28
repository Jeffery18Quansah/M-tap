"use client";

import { DeviceMobileIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";

import { formatPesewas } from "@/lib/money";

interface ApprovingStepInterface {
  amount: number;
}

// Shown while the customer enters their PIN in the mobile money prompt.
export default function ApprovingStep({ amount }: ApprovingStepInterface) {
  return (
    <div className="flex flex-col items-center text-center" role="status">
      <div className="relative flex size-28 items-center justify-center">
        {[0, 1].map((ring) => (
          <motion.span
            key={ring}
            className="absolute inset-0 rounded-full border-2 border-primary"
            initial={{ scale: 0.9, opacity: 0.8 }}
            animate={{ scale: 1.7, opacity: 0 }}
            transition={{ duration: 2.2, repeat: Infinity, delay: ring * 1.1, ease: "easeOut" }}
          />
        ))}
        <span className="relative flex size-28 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <motion.span
            animate={{ rotate: [0, -8, 8, -8, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 1.6 }}
          >
            <DeviceMobileIcon size={46} weight="duotone" aria-hidden="true" />
          </motion.span>
        </span>
      </div>

      <h1 className="mt-10 text-3xl font-extrabold tracking-tight">Check your phone</h1>
      <p className="mt-2 max-w-xs text-muted-foreground">
        Enter your mobile money PIN in the prompt to approve{" "}
        <span className="font-semibold text-foreground tabular-nums">{formatPesewas(amount)}</span>.
      </p>
      <p className="mt-10 text-sm text-muted-foreground">Waiting for approval… Keep this page open.</p>
    </div>
  );
}
