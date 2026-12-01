"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BellRing, Check, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";

import { Person, Phone, Pod, Sparkle, TapWaves, palette, skins } from "@/components/illustrations/kit";

// One payment, on a loop: tap the sticker, the MoMo prompt arrives, the PIN goes in, the pod chimes.
const steps = [
  { phase: "ready", ms: 1100 },
  { phase: "tap", ms: 1000 },
  { phase: "prompt", ms: 800 },
  { phase: "pin", ms: 380 },
  { phase: "pin", ms: 380 },
  { phase: "pin", ms: 380 },
  { phase: "pin", ms: 600 },
  { phase: "paid", ms: 2800 },
] as const;

const PAID_STEP = steps.length - 1;
const ease = [0.22, 1, 0.36, 1] as const;

export function HeroScene() {
  // state
  const [stepIndex, setStepIndex] = useState(0);

  // hooks
  const prefersReducedMotion = useReducedMotion();

  // variables
  // Without motion, show the finished payment rather than an animation.
  const current = prefersReducedMotion ? PAID_STEP : stepIndex;
  const phase = steps[current].phase;
  const isTapping = phase === "tap";
  const showPrompt = phase === "prompt" || phase === "pin" || phase === "paid";
  const pinCount = phase === "paid" ? 4 : phase === "pin" ? current - 2 : 0;
  const isPaid = phase === "paid";

  // effect
  useEffect(() => {
    if (prefersReducedMotion) return;

    const timer = setTimeout(() => setStepIndex((index) => (index + 1) % steps.length), steps[stepIndex].ms);

    return () => clearTimeout(timer);
  }, [stepIndex, prefersReducedMotion]);

  return (
    <div className="relative aspect-[640/560] w-full overflow-hidden rounded-[2rem] bg-[#FFF6D6] sm:rounded-[2.5rem]">
      <svg viewBox="0 0 640 560" className="absolute inset-0 h-full w-full" role="img" aria-labelledby="hero-scene-title">
        <title id="hero-scene-title">
          A customer taps the M-Tap sticker on their phone against a vendor&apos;s counter pod, then approves the payment
          with their MoMo PIN.
        </title>

        <circle cx="470" cy="170" r="120" fill={palette.creamDeep} />
        <Sparkle x={92} y={110} size={14} />
        <Sparkle x={250} y={70} size={9} fill={palette.mint} />

        {/* market stall */}
        <rect x="312" y="40" width="9" height="380" rx="4" fill={palette.ink} />
        <rect x="300" y="30" width="352" height="12" rx="6" fill={palette.ink} />
        {Array.from({ length: 8 }, (_, index) => {
          const x = 306 + index * 42;
          const fill = index % 2 === 0 ? palette.yellow : palette.white;

          return (
            <g key={x} fill={fill}>
              <rect x={x} y="42" width="42" height="50" />
              <circle cx={x + 21} cy="92" r="21" />
            </g>
          );
        })}
        <rect x="340" y="196" width="300" height="11" rx="5" fill={palette.woodDark} />
        <circle cx="372" cy="180" r="17" fill={palette.coral} />
        <circle cx="402" cy="182" r="15" fill={palette.coral} />
        <circle cx="560" cy="178" r="19" fill={palette.yellow} />
        <circle cx="592" cy="180" r="17" fill={palette.yellow} />
        <circle cx="620" cy="176" r="21" fill={palette.mint} />

        {/* the vendor, behind the counter */}
        <Person
          x={510}
          y={572}
          skin={skins.deep}
          hair="wrap"
          wearColor={palette.coral}
          top={palette.blue}
          look={-0.6}
          leftArm={{ elbow: [-66, -196], hand: [-92, -178] }}
          rightArm={{ elbow: [60, -198], hand: [40, -172] }}
        />

        {/* counter */}
        <rect x="292" y="404" width="360" height="17" rx="7" fill={palette.woodDark} />
        <rect x="300" y="420" width="352" height="150" fill={palette.wood} />
        <rect x="322" y="440" width="164" height="44" rx="14" fill={palette.ink} />
        <TapWaves x={346} y={471} color={palette.yellow} scale={0.42} />
        <text x="362" y="468" fill={palette.yellow} fontSize="15" fontWeight="700" fontFamily="inherit">
          Pay with M-Tap
        </text>

        <Pod x={402} y={408} scale={0.5} />
        {/* The pod's screen turns green when the payment is approved. */}
        <motion.rect
          x={368}
          y={360}
          width={64}
          height={25}
          rx={7}
          fill={palette.mint}
          initial={false}
          animate={{ opacity: isPaid ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />

        {/* tap waves while the phone touches the pod */}
        <motion.g
          initial={false}
          animate={{ opacity: isTapping ? 1 : 0, scale: isTapping ? 1 : 0.6 }}
          transition={{ duration: 0.35, ease }}
          style={{ transformOrigin: "392px 334px" }}
        >
          <TapWaves x={392} y={330} />
        </motion.g>

        {/* chime notes when the money arrives */}
        <AnimatePresence>
          {isPaid && (
            <motion.g
              key="notes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: [0, 1, 1, 0], y: -46 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.2, ease: "easeOut" }}
              fill={palette.ink}
            >
              <path d="M436 318v-26l18-5v24" stroke={palette.ink} strokeWidth="4" fill="none" strokeLinecap="round" />
              <circle cx="431" cy="319" r="6" />
              <circle cx="449" cy="312" r="6" />
              <Sparkle x={470} y={300} size={8} fill={palette.yellow} />
            </motion.g>
          )}
        </AnimatePresence>

        {/* the customer */}
        <Person
          x={175}
          y={652}
          scale={1.12}
          skin={skins.brown}
          hair="puff"
          top={palette.mint}
          bottom={palette.ink}
          look={0.7}
          rightArm={{ elbow: [88, -238], hand: [131, -266] }}
        />
        {/* The phone and hand move together toward the pod. */}
        <motion.g
          initial={false}
          animate={isTapping ? { x: 13, y: 6 } : { x: 0, y: 0 }}
          transition={{ duration: 0.45, ease }}
        >
          <Phone x={340} y={330} width={40} height={72} rotate={-14} showBack />
          <circle cx={322} cy={354} r={11.5} fill={skins.brown} />
        </motion.g>
      </svg>

      {/* The MoMo prompt on the customer's phone, in real text so it stays crisp. */}
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            key="prompt"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease }}
            className="absolute top-[6%] left-[4%] w-[46%] max-w-60 rounded-2xl bg-white p-3 shadow-[0_18px_40px_rgba(0,0,0,0.12)] sm:p-4"
            aria-hidden="true"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isPaid ? (
                <motion.div
                  key="paid"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease }}
                  className="flex items-center gap-2.5"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#18C99A] text-white sm:size-9">
                    <Check className="size-4 stroke-[3]" />
                  </span>
                  <span>
                    <span className="block text-xs font-semibold text-black sm:text-sm">Payment approved</span>
                    <span className="block text-[10px] text-neutral-500 sm:text-xs">GH₵ 12.00 to Auntie Ama&apos;s</span>
                  </span>
                </motion.div>
              ) : (
                <motion.div key="pin" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-neutral-500 uppercase sm:text-[11px]">
                    <Smartphone className="size-3.5" />
                    MoMo prompt
                  </p>
                  <p className="mt-1.5 text-xs leading-snug text-black sm:text-sm">
                    Pay <span className="font-semibold">GH₵ 12.00</span> to Auntie Ama&apos;s Kitchen?
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="text-[10px] text-neutral-500 sm:text-xs">PIN</span>
                    {[0, 1, 2, 3].map((dot) => (
                      <motion.span
                        key={dot}
                        className="size-2.5 rounded-full border-2 border-black"
                        initial={false}
                        animate={{ backgroundColor: dot < pinCount ? "#151515" : "rgba(0,0,0,0)", scale: dot < pinCount ? [1, 1.3, 1] : 1 }}
                        transition={{ duration: 0.25 }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* What the vendor sees: the money arrived. */}
      <AnimatePresence>
        {isPaid && (
          <motion.div
            key="received"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.4, delay: 0.25, ease }}
            className="absolute right-[4%] bottom-[5%] flex items-center gap-2 rounded-full bg-black py-2 pr-4 pl-2 text-xs font-semibold text-white shadow-lg sm:text-sm"
            aria-hidden="true"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-[#FFCC00] text-black">
              <BellRing className="size-3.5" />
            </span>
            GH₵ 12.00 received
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
