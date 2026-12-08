"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

// One payment, on a loop: the card taps the counter pod and rings ripple out, the signal travels
// to the phone, the MoMo prompt opens, the PIN goes in, and everything turns green.
const steps = [
  { phase: "ready", ms: 1300 },
  { phase: "tap", ms: 1000 },
  { phase: "prompt", ms: 1000 },
  { phase: "pin", ms: 300 },
  { phase: "pin", ms: 300 },
  { phase: "pin", ms: 300 },
  { phase: "pin", ms: 650 },
  { phase: "paid", ms: 2800 },
] as const;

const PAID_STEP = steps.length - 1;
const ease = [0.22, 1, 0.36, 1] as const;

const ink = "#151515";
const pod = "#1C1C1F";
const yellow = "#FFCC00";
const mint = "#18C99A";
const muted = "#737E8F";
const font = { fontFamily: "inherit" };

// Where the card touches the pod; the rings start here.
const TAP = { x: 236, y: 262 };

function Sparkle({ x, y, size, fill }: { x: number; y: number; size: number; fill: string }) {
  return (
    <path
      d={`M${x} ${y - size}q0 ${size} ${size} ${size}-${size} 0-${size} ${size} 0-${size}-${size}-${size} ${size} 0 ${size}-${size}Z`}
      fill={fill}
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
    <div className="relative aspect-[640/560] w-full overflow-hidden rounded-[1.75rem] bg-brand-yellow">
      <svg viewBox="0 0 640 560" className="absolute inset-0 h-full w-full" role="img" aria-labelledby="hero-scene-title">
        <title id="hero-scene-title">
          An M-Tap card taps a counter pod, the MoMo prompt arrives on the phone, and the payment of GH₵ 12.00 is
          approved with a PIN.
        </title>
        <defs>
          <linearGradient id="hero-screen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#26262A" />
            <stop offset="1" stopColor="#111113" />
          </linearGradient>
          <linearGradient id="hero-card" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#26262A" />
            <stop offset="1" stopColor="#000000" />
          </linearGradient>
        </defs>

        {/* backdrop: quiet rings around the pod */}
        {[120, 190, 260, 330].map((r) => (
          <circle key={r} cx={TAP.x} cy={TAP.y + 70} r={r} fill="none" stroke="#ffffff" strokeOpacity={0.3 - r / 1800} strokeWidth="1.5" />
        ))}
        <Sparkle x={70} y={150} size={13} fill="#ffffff" />
        <Sparkle x={600} y={440} size={11} fill={ink} />
        <circle cx="596" cy="60" r="6" fill={mint} />
        <circle cx="54" cy="420" r="5" fill={ink} opacity="0.5" />

        {/* tap ripples while the card is on the pod */}
        <AnimatePresence>
          {(isTapping || isAsking) &&
            [0, 0.45].map((delay) => (
              <motion.circle
                key={delay}
                cx={TAP.x}
                cy={TAP.y}
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                initial={{ r: 20, opacity: 0 }}
                animate={{ r: [20, 160], opacity: [0.9, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, delay, repeat: Infinity, ease: "easeOut" }}
              />
            ))}
        </AnimatePresence>

        {/* the counter pod */}
        <ellipse cx="236" cy="500" rx="150" ry="14" fill={ink} opacity="0.14" />
        <rect x="96" y="262" width="280" height="226" rx="44" fill={pod} />
        <rect x="196" y="276" width="80" height="6" rx="3" fill={yellow} opacity="0.9" />
        <rect
          x="124"
          y="304"
          width="224"
          height="110"
          rx="22"
          fill={isPaid ? mint : "url(#hero-screen)"}
          style={{ transition: "fill 300ms" }}
        />
        <text x="236" y="354" textAnchor="middle" fontSize="30" fontWeight="700" fill="#fff" style={font}>
          {isPaid ? "Paid" : "GH₵ 12.00"}
        </text>
        <text x="236" y="383" textAnchor="middle" fontSize="13" fill="#fff" opacity="0.7" style={font}>
          {isPaid ? "Thank you!" : isAsking ? "Approve on your phone" : isTapping ? "Reading card…" : "Tap to pay"}
        </text>
        {[196, 236, 276].map((cx, i) => (
          <circle
            key={cx}
            cx={cx}
            cy="448"
            r="9"
            fill={i === 1 && (isTapping || isAsking) ? yellow : "#333338"}
            style={{ transition: "fill 300ms" }}
          />
        ))}

        {/* the M-Tap card: hovers, then drops onto the pod */}
        <motion.g
          initial={false}
          animate={
            isCardDown
              ? { x: TAP.x, y: TAP.y - 48, rotate: -6, scale: 0.96 }
              : { x: TAP.x + 10, y: 124, rotate: -16, scale: 1 }
          }
          transition={{ duration: 0.6, ease }}
        >
          <rect x="-104" y="-60" width="208" height="130" rx="20" fill={ink} opacity="0.2" transform="translate(6 12)" />
          <rect x="-104" y="-66" width="208" height="130" rx="20" fill="url(#hero-card)" />
          <rect x="-104" y="-66" width="208" height="130" rx="20" fill="none" stroke="#ffffff" strokeOpacity="0.1" />
          <text x="-80" y="-28" fontSize="22" fontWeight="700" fill={yellow} style={font}>
            M-Tap
          </text>
          <path d="M62 -44a12 12 0 0 1 8 14M70 -54a24 24 0 0 1 14 28" stroke={yellow} strokeWidth="4" strokeLinecap="round" fill="none" />
          <rect x="-80" y="-10" width="40" height="30" rx="7" fill={yellow} />
          <path d="M-80 5h40M-60 -10v30" stroke={pod} strokeWidth="1.5" opacity="0.4" />
          <text x="-80" y="48" fontSize="13" fontWeight="500" fill="#ffffff" opacity="0.6" letterSpacing="2" style={font}>
            •••• 4821
          </text>
        </motion.g>

        {/* the signal travelling from the pod to the phone */}
        <path
          id="hero-signal"
          d="M360 300 C 392 236, 412 220, 438 214"
          fill="none"
          stroke={ink}
          strokeOpacity="0.3"
          strokeWidth="2.5"
          strokeDasharray="2 9"
          strokeLinecap="round"
        />
        {phase === "prompt" && (
          <circle r="7" fill={ink}>
            <animateMotion dur="0.9s" repeatCount="indefinite">
              <mpath href="#hero-signal" />
            </animateMotion>
          </circle>
        )}

        {/* the customer's phone */}
        <g transform="translate(522 270) rotate(7)">
          <rect x="-86" y="-176" width="172" height="336" rx="32" fill={ink} opacity="0.18" transform="translate(8 12)" />
          <rect x="-86" y="-176" width="172" height="336" rx="32" fill="#2B2B2E" />
          <rect x="-77" y="-167" width="154" height="318" rx="25" fill="#FAFAF8" />
          <rect x="-22" y="-160" width="44" height="9" rx="4.5" fill="#2B2B2E" />

          <AnimatePresence mode="wait" initial={false}>
            {isPaid ? (
              <motion.g
                key="paid"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease }}
              >
                <circle cx="0" cy="-58" r="38" fill="#E7F8F2" />
                <circle cx="0" cy="-58" r="26" fill={mint} />
                <path d="M-11 -58l8 8 15-17" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <text x="0" y="6" textAnchor="middle" fontSize="19" fontWeight="700" fill={ink} style={font}>
                  Payment sent
                </text>
                <text x="0" y="28" textAnchor="middle" fontSize="11.5" fill={muted} style={font}>
                  GH₵ 12.00 · Auntie Ama&apos;s
                </text>
                <rect x="-58" y="96" width="116" height="30" rx="15" fill="#ECEFF3" />
                <text x="0" y="115" textAnchor="middle" fontSize="11" fontWeight="600" fill={ink} style={font}>
                  Done
                </text>
              </motion.g>
            ) : isAsking ? (
              <motion.g
                key="ask"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease }}
              >
                <rect x="-77" y="-104" width="154" height="255" rx="22" fill="#ffffff" />
                <rect x="-24" y="-96" width="48" height="5" rx="2.5" fill="#D9DEE7" />
                <rect x="-30" y="-80" width="60" height="20" rx="10" fill={yellow} />
                <text x="0" y="-66" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} style={font}>
                  MoMo
                </text>
                <text x="0" y="-32" textAnchor="middle" fontSize="22" fontWeight="700" fill={ink} style={font}>
                  GH₵ 12.00
                </text>
                <text x="0" y="-15" textAnchor="middle" fontSize="10" fill={muted} style={font}>
                  to Auntie Ama&apos;s Kitchen
                </text>
                {[-27, -9, 9, 27].map((cx, index) => (
                  <circle key={cx} cx={cx} cy="8" r="5.5" fill={pinCount > index ? ink : "none"} stroke={ink} strokeWidth="2" />
                ))}
                {/* keypad */}
                {[0, 1, 2, 3].map((row) =>
                  [-38, 0, 38].map((cx) => (
                    <rect key={`${row}:${cx}`} x={cx - 15} y={32 + row * 25} width="30" height="18" rx="9" fill="#F2F3F5" />
                  )),
                )}
              </motion.g>
            ) : (
              <motion.g key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <text x="0" y="-92" textAnchor="middle" fontSize="11" fill={muted} style={font}>
                  Tuesday 12
                </text>
                <text x="0" y="-56" textAnchor="middle" fontSize="38" fontWeight="600" fill={ink} style={font}>
                  09:41
                </text>
                <rect x="-62" y="-16" width="124" height="44" rx="14" fill="#ffffff" stroke="#ECEFF3" />
                <rect x="-52" y="-6" width="24" height="24" rx="7" fill={yellow} />
                <rect x="-20" y="-3" width="62" height="6" rx="3" fill="#D9DEE7" />
                <rect x="-20" y="9" width="44" height="6" rx="3" fill="#ECEFF3" />
              </motion.g>
            )}
          </AnimatePresence>
        </g>

        {/* "received" chip for the shop, on paid */}
        <AnimatePresence>
          {isPaid && (
            <motion.g
              key="chip"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease }}
            >
              <rect x="32" y="40" width="214" height="52" rx="26" fill="#fff" />
              <circle cx="60" cy="66" r="13" fill={mint} />
              <path d="M54 66l4.5 4.5 8-9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <text x="84" y="62" fontSize="13.5" fontWeight="700" fill={ink} style={font}>
                + GH₵ 12.00
              </text>
              <text x="84" y="78" fontSize="10.5" fill={muted} style={font}>
                Auntie Ama&apos;s Kitchen
              </text>
            </motion.g>
          )}
        </AnimatePresence>

        {/* the promise, always on */}
        <g transform="translate(372 494)">
          <rect x="0" y="0" width="238" height="40" rx="20" fill={ink} />
          <rect x="17" y="17" width="14" height="11" rx="2.5" fill={yellow} />
          <path d="M20 17v-3a4 4 0 0 1 8 0v3" stroke={yellow} strokeWidth="2" fill="none" />
          <text x="40" y="25" fontSize="12" fontWeight="600" fill="#fff" style={font}>
            Your PIN, only on your phone
          </text>
        </g>
      </svg>
    </div>
  );
}
