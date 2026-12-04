"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState, type ComponentType } from "react";

import { StepLinkScene, StepStickScene, StepTapScene } from "@/components/illustrations/scenes";

import { Reveal, easeOut } from "./marketing-motion";

interface Step {
  title: string;
  body: string;
  Scene: ComponentType<{ className?: string }>;
}

const steps: Step[] = [
  {
    title: "Get your card",
    body: "Pick up an M-Tap card for your wallet, or a sticker for the back of your phone if you prefer. Any phone works, even a basic one.",
    Scene: StepStickScene,
  },
  {
    title: "Link your MoMo number",
    body: "Scan the QR code on the packaging, then choose your mobile money number and network. Approve a one-off GH₵ 1.00 linking fee with your PIN and the card is yours. The fee isn't refunded.",
    Scene: StepLinkFeeScene,
  },
  {
    title: "Tap and approve",
    body: "At the counter, tap your card (or your phone, if you use a sticker) on the pod. A MoMo prompt pops up on your phone. Enter your PIN and the payment is done.",
    Scene: StepTapScene,
  },
];

// Step 2 shows the GH₵ 1.00 prompt rather than the SMS code.
function StepLinkFeeScene({ className }: { className?: string }) {
  return <StepLinkScene className={className} variant="fee" />;
}

interface StepItemInterface {
  step: Step;
  index: number;
  isActive: boolean;
  onActive: (index: number) => void;
}

function StepItem({ step, index, isActive, onActive }: StepItemInterface) {
  // hooks
  const ref = useRef<HTMLLIElement>(null);
  // "Active" when the step crosses the middle of the screen.
  const isInView = useInView(ref, { margin: "-45% 0px -45% 0px" });

  // effect
  useEffect(() => {
    if (isInView) onActive(index);
  }, [isInView, index, onActive]);

  return (
    <li ref={ref} className="lg:flex lg:min-h-[52vh] lg:items-center">
      <div className={`transition-opacity duration-500 ${isActive ? "lg:opacity-100" : "lg:opacity-35"}`}>
        {/* Phones get the picture with each step; desktop shows it in the sticky panel. */}
        <div className="mb-6 overflow-hidden rounded-[1.75rem] bg-[#FFF6D6] lg:hidden">
          <step.Scene className="h-auto w-full" />
        </div>
        <span className="text-sm font-bold text-neutral-400">Step {index + 1}</span>
        <h3 className="mt-2 text-3xl font-bold tracking-tight text-black sm:text-4xl">{step.title}</h3>
        <p className="mt-4 max-w-[440px] text-base leading-7 text-neutral-600">{step.body}</p>
      </div>
    </li>
  );
}

export function HowItWorksSection() {
  // state
  const [activeIndex, setActiveIndex] = useState(0);

  // variables
  const ActiveScene = steps[activeIndex].Scene;

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-[#FAFAF8] py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <Reveal className="max-w-[620px]">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.01em] text-black sm:text-5xl">
            Set up once. Then just tap.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-12 lg:mt-6 lg:grid-cols-2 lg:gap-20">
          {/* sticky picture, desktop only */}
          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-210px)]">
              <div className="relative overflow-hidden rounded-[2rem] bg-[#FFF6D6]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeIndex}
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -8 }}
                    transition={{ duration: 0.45, ease: easeOut }}
                  >
                    <ActiveScene className="h-auto w-full" />
                  </motion.div>
                </AnimatePresence>
              </div>
              {/* progress: one bar per step */}
              <div className="mt-5 flex gap-2" aria-hidden="true">
                {steps.map((step, index) => (
                  <span key={step.title} className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-200">
                    <motion.span
                      className="block h-full origin-left rounded-full bg-black"
                      initial={false}
                      animate={{ scaleX: index <= activeIndex ? 1 : 0 }}
                      transition={{ duration: 0.5, ease: easeOut }}
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <ol className="flex flex-col gap-14 lg:gap-0">
            {steps.map((step, index) => (
              <StepItem key={step.title} step={step} index={index} isActive={index === activeIndex} onActive={setActiveIndex} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
