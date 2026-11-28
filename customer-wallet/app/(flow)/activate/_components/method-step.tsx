"use client";

import { CaretRightIcon, ContactlessPaymentIcon, KeyboardIcon, QrCodeIcon, type Icon } from "@phosphor-icons/react";
import { motion } from "motion/react";

import StepHeading from "@/components/step-heading";

import type { ActivationStep } from "./activation-flow";

interface MethodOption {
  step: ActivationStep;
  title: string;
  description: string;
  icon: Icon;
  tint: string;
}

const options: MethodOption[] = [
  {
    step: "scan",
    title: "Scan the QR code",
    description: "It's on the card's packaging",
    icon: QrCodeIcon,
    tint: "bg-accent text-accent-foreground",
  },
  {
    step: "nfc",
    title: "Tap it to your phone",
    description: "Android phones with NFC",
    icon: ContactlessPaymentIcon,
    tint: "bg-success-soft text-success",
  },
  {
    step: "manual",
    title: "Type the code",
    description: "The 14-character code on the packaging",
    icon: KeyboardIcon,
    tint: "bg-info-soft text-info",
  },
];

interface MethodStepInterface {
  onSelect: (step: ActivationStep) => void;
}

export default function MethodStep({ onSelect }: MethodStepInterface) {
  return (
    <div className="flex flex-col gap-8">
      <StepHeading title="Add a card" description="How would you like to find your new card or sticker?" />

      <ul className="flex flex-col gap-3">
        {options.map((option, index) => {
          const IconComponent = option.icon;

          return (
            <motion.li
              key={option.step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.06 }}
            >
              <button
                type="button"
                onClick={() => onSelect(option.step)}
                className="flex w-full items-center gap-4 rounded-3xl border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${option.tint}`}>
                  <IconComponent size={24} weight="duotone" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-heading font-bold">{option.title}</span>
                  <span className="block text-sm text-muted-foreground">{option.description}</span>
                </span>
                <CaretRightIcon size={18} className="text-muted-foreground" aria-hidden="true" />
              </button>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
