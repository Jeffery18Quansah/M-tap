"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

// One payment, on a loop, drawn like the wallet's illustrations: the card taps the counter pod,
// the MoMo prompt lands on the phone, the PIN goes in, and both screens turn green.
const steps = [
  { phase: "ready", ms: 1200 },
  { phase: "tap", ms: 900 },
  { phase: "prompt", ms: 900 },
  { phase: "pin", ms: 320 },
  { phase: "pin", ms: 320 },
  { phase: "pin", ms: 320 },
  { phase: "pin", ms: 600 },
  { phase: "paid", ms: 2600 },
] as const;

const PAID_STEP = steps.length - 1;
const ease = [0.22, 1, 0.36, 1] as const;

const ink = "#151515";
const yellow = "#FFCC00";
const mint = "#18C99A";

// The four-point sparkle the wallet art uses.
function Sparkle({ x, y, size, fill, className }: { x: number; y: number; size: number; fill?: string; className?: string }) {
  return (
    <path
      d={`M${x} ${y - size}q0 ${size} ${size} ${size}-${size} 0-${size} ${size} 0-${size}-${size}-${size} ${size} 0 ${size}-${size}Z`}
      fill={fill}
      className={className}
    />
  );
}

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
  const isAsking = phase === "prompt" || phase === "pin";
  const isPaid = phase === "paid";
  const pinCount = isPaid ? 4 : phase === "pin" ? current - 2 : 0;
  const isCardDown = phase !== "ready";

  // effect
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setTimeout(() => setStepIndex((index) => (index + 1) % steps.length), steps[stepIndex].ms);

    return () => clearTimeout(timer);
  }, [stepIndex, prefersReducedMotion]);

  return (
    <div className="relative aspect-[640/560] w-full overflow-hidden rounded-[1.75rem] bg-brand-sky">
      <svg viewBox="0 0 640 560" className="absolute inset-0 h-full w-full" role="img" aria-labelledby="hero-scene-title">
        <title id="hero-scene-title">
          An M-Tap card taps a counter pod, the MoMo prompt arrives on the phone, and the payment of GH₵ 12.00 is
          approved with a PIN.
        </title>

        {/* backdrop */}
        <circle cx="300" cy="300" r="230" className="fill-[#ffffff] opacity-45 dark:fill-brand-yellow dark:opacity-15" />
        <Sparkle x={86} y={120} size={14} fill={yellow} />
        <Sparkle x={568} y={420} size={12} fill={mint} />
        <Sparkle x={560} y={70} size={8} className="fill-[#151515] dark:fill-[#ffffff]" />
        <circle cx="92" cy="360" r="7" fill={mint} />
        <ellipse cx="290" cy="505" rx="215" ry="16" fill={ink} opacity="0.08" />

        {/* the counter pod */}
        <rect x="150" y="300" width="270" height="196" rx="42" fill="#2B2B2E" />
        <rect x="178" y="280" width="214" height="40" rx="20" fill={yellow} />
        <rect x="182" y="340" width="206" height="84" rx="20" fill={isPaid ? mint : ink} style={{ transition: "fill 300ms" }} />
        <text x="285" y="381" textAnchor="middle" fontSize="28" fontWeight="600" fill="#fff" style={{ fontFamily: "inherit" }}>
          {isPaid ? "Paid" : "GH₵ 12.00"}
        </text>
        <text x="285" y="406" textAnchor="middle" fontSize="13" fill="#fff" opacity="0.7" style={{ fontFamily: "inherit" }}>
          {isPaid ? "Thank you" : isAsking ? "Approve on your phone" : isTapping ? "Reading card" : "Tap to pay"}
        </text>
        {[235, 285, 335].map((cx) => (
          <circle key={cx} cx={cx} cy="458" r="11" fill="#3D3D42" />
        ))}

        {/* contactless waves while the card is on the pod */}
        <AnimatePresence>
          {(isTapping || isAsking) && (
            <motion.g
              key="waves"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, repeat: Infinity }}
            >
              <path d="M418 236a26 26 0 0 1 18 30M432 214a52 52 0 0 1 32 58" stroke={yellow} strokeWidth="7" strokeLinecap="round" fill="none" />
            </motion.g>
          )}
        </AnimatePresence>

        {/* the M-Tap card: hovers above the pod, then drops onto it */}
        <motion.g
          initial={false}
          animate={isCardDown ? { x: 285, y: 232, rotate: -4 } : { x: 300, y: 128, rotate: -14 }}
          transition={{ duration: 0.55, ease }}
        >
          <rect x="-98" y="-58" width="196" height="122" rx="20" fill={ink} opacity="0.12" transform="translate(4 8)" />
          <rect x="-98" y="-62" width="196" height="122" rx="20" fill={yellow} />
          <text x="-76" y="-26" fontSize="22" fontWeight="700" fill={ink} style={{ fontFamily: "inherit" }}>
            M-Tap
          </text>
          <path d="M58 -40a12 12 0 0 1 8 14M66 -50a24 24 0 0 1 14 28" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" />
          <rect x="-76" y="-6" width="38" height="28" rx="7" fill="#E6B800" />
          <text x="-76" y="44" fontSize="13" fontWeight="500" fill={ink} opacity="0.6" letterSpacing="2" style={{ fontFamily: "inherit" }}>
            •••• 4821
          </text>
        </motion.g>

        {/* the customer's phone */}
        <g transform="translate(500 236) rotate(9)">
          <rect x="-74" y="-156" width="148" height="262" rx="30" fill="#3D3D42" />
          <rect x="-65" y="-146" width="130" height="242" rx="23" fill="#FAFAF8" />
          <rect x="-20" y="-139" width="40" height="8" rx="4" fill="#3D3D42" />

          <AnimatePresence mode="wait" initial={false}>
            {isPaid ? (
              <motion.g key="paid" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }}>
                <circle cx="0" cy="-58" r="32" fill="#E7F8F2" />
                <path d="M-13 -58l9 9 18-19" stroke={mint} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <text x="0" y="0" textAnchor="middle" fontSize="18" fontWeight="700" fill={ink} style={{ fontFamily: "inherit" }}>
                  Paid
                </text>
                <text x="0" y="22" textAnchor="middle" fontSize="12" fill="#737E8F" style={{ fontFamily: "inherit" }}>
                  GH₵ 12.00
                </text>
              </motion.g>
            ) : isAsking ? (
              <motion.g key="ask" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }}>
                <rect x="-52" y="-112" width="104" height="22" rx="11" fill={yellow} />
                <text x="0" y="-97" textAnchor="middle" fontSize="11" fontWeight="600" fill={ink} style={{ fontFamily: "inherit" }}>
                  MoMo
                </text>
                <text x="0" y="-60" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink} style={{ fontFamily: "inherit" }}>
                  Pay GH₵ 12.00
                </text>
                <text x="0" y="-42" textAnchor="middle" fontSize="10" fill="#737E8F" style={{ fontFamily: "inherit" }}>
                  to Auntie Ama&apos;s
                </text>
                <text x="0" y="-29" textAnchor="middle" fontSize="10" fill="#737E8F" style={{ fontFamily: "inherit" }}>
                  Kitchen
                </text>
                {[-27, -9, 9, 27].map((cx, index) => (
                  <circle key={cx} cx={cx} cy="4" r="6" fill={pinCount > index ? ink : "none"} stroke={ink} strokeWidth="2.5" />
                ))}
                <rect x="-44" y="44" width="88" height="26" rx="13" fill={yellow} />
                <text x="0" y="61" textAnchor="middle" fontSize="11" fontWeight="600" fill={ink} style={{ fontFamily: "inherit" }}>
                  Approve
                </text>
              </motion.g>
            ) : (
              <motion.g key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <text x="0" y="-70" textAnchor="middle" fontSize="30" fontWeight="600" fill={ink} style={{ fontFamily: "inherit" }}>
                  09:41
                </text>
                <rect x="-40" y="-52" width="80" height="8" rx="4" fill="#D9DEE7" />
                <rect x="-48" y="40" width="96" height="34" rx="12" fill="#ECEFF3" />
              </motion.g>
            )}
          </AnimatePresence>
        </g>

        {/* "received" chip, on paid */}
        <AnimatePresence>
          {isPaid && (
            <motion.g key="chip" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
              <rect x="40" y="52" width="196" height="44" rx="22" fill="#fff" />
              <circle cx="64" cy="74" r="10" fill={mint} />
              <path d="M59 74l4 4 7-8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <text x="84" y="79" fontSize="14" fontWeight="600" fill={ink} style={{ fontFamily: "inherit" }}>
                GH₵ 12.00 received
              </text>
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
}
