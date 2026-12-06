"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Nfc } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

import { easeOut } from "./marketing-motion";

type Phase = "idle" | "tap" | "prompt" | "pin" | "paid";

// How long each part of the payment stays on screen, in ms. The PIN step runs once per digit.
const timings = { tap: 750, prompt: 650, pin: 330, paid: 2600 };

const podText: Record<Phase, { title: string; detail: string }> = {
  idle: { title: "GH₵ 12.00", detail: "Tap to pay" },
  tap: { title: "GH₵ 12.00", detail: "Reading card" },
  prompt: { title: "GH₵ 12.00", detail: "Approve on your phone" },
  pin: { title: "GH₵ 12.00", detail: "Approve on your phone" },
  paid: { title: "Paid", detail: "Thank you" },
};

const statusText: Record<Phase, string> = {
  idle: "",
  tap: "Card tapped on the counter pod.",
  prompt: "A MoMo prompt arrives on the customer's phone.",
  pin: "The customer enters their MoMo PIN.",
  paid: "Paid. GH₵ 12.00 to Ama's Chop Bar.",
};

// A payment you can play: tap the card on the pod, the MoMo prompt arrives, the PIN goes in, done.
// It plays once by itself shortly after the page loads, then waits for the visitor to tap.
export function TapDemo() {
  // state
  const [phase, setPhase] = useState<Phase>("idle");
  const [pinCount, setPinCount] = useState(0);
  const [hasPlayed, setHasPlayed] = useState(false);

  // refs
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // hooks
  const prefersReducedMotion = useReducedMotion();

  // functions
  const play = useCallback(() => {
    if (phase !== "idle") return;
    timers.current.forEach(clearTimeout);
    setHasPlayed(true);

    const queue: [number, () => void][] = [];
    let at = 0;
    const add = (wait: number, step: () => void) => {
      queue.push([at, step]);
      at += wait;
    };

    add(timings.tap, () => setPhase("tap"));
    add(timings.prompt, () => {
      setPinCount(0);
      setPhase("prompt");
    });
    for (let digit = 1; digit <= 4; digit++) {
      add(timings.pin, () => {
        setPhase("pin");
        setPinCount(digit);
      });
    }
    add(timings.paid, () => setPhase("paid"));
    add(0, () => {
      setPhase("idle");
      setPinCount(0);
    });

    timers.current = queue.map(([delay, step]) => setTimeout(step, delay));
  }, [phase]);

  // effect
  // One run by itself, so the page shows what M-Tap does before anyone touches it.
  useEffect(() => {
    if (prefersReducedMotion || hasPlayed) return;
    const start = setTimeout(play, 1300);

    return () => clearTimeout(start);
  }, [play, prefersReducedMotion, hasPlayed]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // variables
  const isCardDown = phase === "tap";
  const showPrompt = phase === "prompt" || phase === "pin" || phase === "paid";
  const isPaid = phase === "paid";

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-black sm:rounded-[2.5rem]">
      {/* The phone's MoMo prompt drops in over everything, like a real notification. */}
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            key="prompt"
            initial={{ y: "-120%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-120%", opacity: 0 }}
            transition={{ duration: 0.45, ease: easeOut }}
            className="absolute inset-x-[6%] top-[5%] z-30 rounded-[1.4rem] bg-white p-4 shadow-[0_20px_50px_rgba(0,0,0,0.35)] sm:p-5"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
              <span className="flex size-5 items-center justify-center rounded-md bg-brand-yellow text-[9px] font-bold text-black">
                M
              </span>
              MoMo
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {isPaid ? (
                <motion.div
                  key="paid"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-3 flex items-center gap-3"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-mint text-white">
                    <Check className="size-5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  <p className="text-[15px] leading-snug font-semibold text-black sm:text-base">
                    You paid GH₵ 12.00 to Ama&apos;s Chop Bar
                  </p>
                </motion.div>
              ) : (
                <motion.div key="ask" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-3">
                  <p className="text-[15px] leading-snug font-semibold text-black sm:text-base">
                    Pay GH₵ 12.00 to Ama&apos;s Chop Bar?
                  </p>
                  <div className="mt-3 flex items-center gap-2" aria-hidden="true">
                    <span className="text-xs text-neutral-500">PIN</span>
                    {[1, 2, 3, 4].map((digit) => (
                      <span
                        key={digit}
                        className={cn(
                          "size-3 rounded-full border-2 border-black transition-colors duration-150",
                          pinCount >= digit ? "bg-black" : "bg-transparent",
                        )}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The counter pod. */}
      <div className="absolute bottom-[9%] left-1/2 z-10 flex aspect-square w-[50%] -translate-x-1/2 flex-col rounded-[22%] bg-white p-[6%] shadow-[0_-8px_0_0_rgba(255,255,255,0.08)_inset]">
        <div
          className={cn(
            "flex flex-1 flex-col items-center justify-center rounded-[16%] text-center transition-colors duration-300",
            isPaid ? "bg-brand-mint" : "bg-neutral-900",
          )}
        >
          <p className="text-[clamp(1rem,3.4vw,1.6rem)] font-semibold text-white tabular-nums lg:text-[1.6rem]">
            {podText[phase].title}
          </p>
          <p className="mt-0.5 text-[clamp(0.6rem,1.6vw,0.8rem)] text-white/70 lg:text-[0.8rem]">{podText[phase].detail}</p>
        </div>
        <div className="flex items-center justify-center pt-[8%] text-black">
          <motion.span
            animate={phase === "idle" ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
            transition={phase === "idle" ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
          >
            <Nfc className="size-[clamp(1.1rem,3vw,1.6rem)]" aria-hidden="true" />
          </motion.span>
        </div>
      </div>

      {/* The card. It's the button: tap it to play the payment. */}
      <motion.button
        type="button"
        onClick={play}
        disabled={phase !== "idle"}
        aria-label="Try it: tap the card to pay GH₵ 12.00"
        initial={false}
        animate={isCardDown ? { top: "47%", left: "23%", rotate: 0, scale: 0.97 } : { top: "18%", left: "36%", rotate: -9, scale: 1 }}
        transition={{ duration: 0.55, ease: easeOut }}
        whileHover={phase === "idle" ? { rotate: -4, y: -6 } : undefined}
        className="absolute z-20 flex aspect-[1.586] w-[54%] cursor-pointer flex-col justify-between rounded-[9%/14%] bg-brand-yellow p-[5%] text-left text-black shadow-[0_24px_40px_rgba(0,0,0,0.45)] focus-visible:ring-4 focus-visible:ring-white focus-visible:outline-none disabled:cursor-default"
      >
        <span className="flex items-start justify-between">
          <span className="text-[clamp(0.85rem,2.4vw,1.25rem)] font-bold tracking-tight lg:text-xl">M-Tap</span>
          <Nfc className="size-[clamp(1rem,2.6vw,1.4rem)]" aria-hidden="true" />
        </span>
        <span className="text-[clamp(0.6rem,1.5vw,0.8rem)] font-medium tracking-[0.18em] text-black/60 tabular-nums lg:text-[0.8rem]">
          •••• 4821
        </span>
      </motion.button>

      {/* Invites a tap once the first run is over; hidden while a payment plays. */}
      <AnimatePresence>
        {phase === "idle" && hasPlayed && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-x-0 top-[6%] z-0 text-center text-sm font-medium text-white/60"
            aria-hidden="true"
          >
            Tap the card to try again
          </motion.p>
        )}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {statusText[phase]}
      </p>
    </div>
  );
}
