"use client";

import { BankIcon, CheckCircleIcon, LightningIcon, type Icon } from "@phosphor-icons/react";
import { motion } from "motion/react";

import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";

const points: { icon: Icon; title: string; description: string }[] = [
  { icon: BankIcon, title: "Choose where money goes", description: "Your mobile money wallet or a bank account." },
  { icon: CheckCircleIcon, title: "We confirm the account", description: "You'll see the name on the account before saving." },
  { icon: LightningIcon, title: "Payouts happen automatically", description: "No need to withdraw. Paystack sends it for you." },
];

interface IntroStepInterface {
  businessName: string;
  onStart: () => void;
}

export default function IntroStep({ businessName, onStart }: IntroStepInterface) {
  return (
    <div className="flex flex-col gap-8">
      <StepHeading
        title="Set up payouts"
        description={`Before ${businessName || "your business"} can take payments, tell us where to send your money. It takes about a minute.`}
      />

      <ul className="flex flex-col gap-3">
        {points.map((point, index) => {
          const IconComponent = point.icon;

          return (
            <motion.li
              key={point.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.07 }}
              className="flex items-start gap-4 rounded-3xl border bg-card p-4"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <IconComponent size={22} weight="duotone" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-heading font-bold">{point.title}</span>
                <span className="block text-sm text-muted-foreground">{point.description}</span>
              </span>
            </motion.li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-3">
        <Button size="lg" onClick={onStart}>
          Set up payouts
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          We check the account name with Paystack before saving it.
        </p>
      </div>
    </div>
  );
}
