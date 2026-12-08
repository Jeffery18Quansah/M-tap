"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { Arm, Card, Person, Phone, palette, skins } from "@/components/illustrations/kit";

// One payment, on a loop: the customer taps their card on the counter pod, the MoMo prompt opens on
// their phone, the PIN goes in, and the pod and the shop both see it paid.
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

// The customer: where they stand, how big they are, and their right shoulder, which the tapping
// arm turns around.
const PERSON = { x: 250, y: 548, scale: 1.4 };
const SHOULDER = { x: PERSON.x + 38 * PERSON.scale, y: PERSON.y - 242 * PERSON.scale };
// Where the card touches the pod; the ripples start here.
const TAP = { x: 530, y: 266 };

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
  const armRef = useRef<SVGGElement>(null);
  // How far the tapping arm has turned down, in degrees. Set on the element as an SVG rotate, so it
  // turns around the shoulder.
  const armAngle = useSpring(0, { stiffness: 260, damping: 24 });

  // variables
  // Without motion, show the finished payment rather than an animation.
  const current = prefersReducedMotion ? PAID_STEP : stepIndex;
  const phase = steps[current].phase;
  const isTapping = phase === "tap";
  const isAsking = phase === "prompt" || phase === "pin";
  const isPaid = phase === "paid";
  const isCardDown = isTapping || isAsking;
  const pinCount = isPaid ? 4 : phase === "pin" ? current - 2 : 0;

  // effect
  useEffect(() => {
    armAngle.set(isCardDown ? 8 : 0);
  }, [armAngle, isCardDown]);

  useMotionValueEvent(armAngle, "change", (angle) => armRef.current?.setAttribute("transform", `rotate(${angle})`));

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setTimeout(() => setStepIndex((index) => (index + 1) % steps.length), steps[stepIndex].ms);

    return () => clearTimeout(timer);
  }, [stepIndex, prefersReducedMotion]);

  return (
    <div className="relative aspect-[640/560] w-full">
      <svg
        viewBox="0 0 640 560"
        className="absolute inset-0 h-full w-full overflow-visible text-text-primary"
        role="img"
        aria-labelledby="hero-scene-title"
      >
        <title id="hero-scene-title">
          A customer taps their M-Tap card on a shop&apos;s counter pod, approves the GH₵ 12.00 MoMo prompt on their
          phone with their PIN, and the shop sees it paid.
        </title>

        {/* backdrop: no panel, the scene stands on the page itself */}
        <Sparkle x={606} y={96} size={14} fill={yellow} />
        <Sparkle x={392} y={112} size={9} fill="currentColor" />
        <Sparkle x={70} y={420} size={10} fill={yellow} />
        <circle cx="40" cy="360" r="6" fill={mint} />

        {/* tap ripples while the card is on the pod */}
        <AnimatePresence>
          {isCardDown &&
            [0, 0.45].map((delay) => (
              <motion.circle
                key={delay}
                cx={TAP.x}
                cy={TAP.y}
                fill="none"
                stroke={yellow}
                strokeWidth="3"
                initial={{ r: 16, opacity: 0 }}
                animate={{ r: [16, 130], opacity: [0.9, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, delay, repeat: Infinity, ease: "easeOut" }}
              />
            ))}
        </AnimatePresence>

        {/* the shop counter */}
        <ellipse cx="530" cy="548" rx="110" ry="8" fill={ink} opacity="0.12" className="dark:fill-[#F5F5F5] dark:opacity-[0.07]" />
        
        <rect x="438" y="390" width="184" height="158" fill={palette.wood} className="dark:fill-[#3A3127]" />
        <rect x="438" y="390" width="184" height="10" fill="#000" opacity="0.06" />
        <rect x="428" y="376" width="204" height="16" rx="6" fill={palette.woodDark} className="dark:fill-[#5C4C35]" />
        <text x="530" y="528" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.6" fill={ink} opacity="0.5" className="dark:fill-[#F5F5F5]" style={font}>
          AUNTIE AMA&apos;S KITCHEN
        </text>

        {/* the counter pod */}
        <ellipse cx="530" cy="378" rx="86" ry="6" fill={ink} opacity="0.15" />
        <rect x="450" y="260" width="160" height="118" rx="28" fill={pod} stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.5" />
        <rect x="502" y="268" width="56" height="4" rx="2" fill={yellow} opacity="0.9" />
        <rect x="466" y="280" width="128" height="60" rx="14" fill={isPaid ? mint : "#2A2A2F"} style={{ transition: "fill 300ms" }} />
        <text x="530" y="312" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff" style={font}>
          {isPaid ? "Paid" : "GH₵ 12.00"}
        </text>
        <text x="530" y="330" textAnchor="middle" fontSize="9.5" fill="#fff" opacity="0.75" style={font}>
          {isPaid ? "Thank you!" : isAsking ? "Approve on your phone" : isTapping ? "Reading card…" : "Tap to pay"}
        </text>
        {[505, 530, 555].map((cx, i) => (
          <circle
            key={cx}
            cx={cx}
            cy="359"
            r="6"
            fill={i === 1 && isCardDown ? yellow : "#38383E"}
            style={{ transition: "fill 300ms" }}
          />
        ))}

        {/* the shop's "received" chip, on paid */}
        <AnimatePresence>
          {isPaid && (
            <motion.g
              key="chip"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease }}
            >
              <rect x="442" y="414" width="176" height="50" rx="25" fill={ink} />
              <circle cx="468" cy="439" r="12" fill={mint} />
              <path d="M462.5 439l4 4 7.5-8.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <text x="490" y="436" fontSize="13" fontWeight="700" fill="#fff" style={font}>
                + GH₵ 12.00
              </text>
              <text x="490" y="451" fontSize="9.5" fill="#fff" opacity="0.65" style={font}>
                Received just now
              </text>
            </motion.g>
          )}
        </AnimatePresence>

        {/* the customer, phone in one hand; the tapping arm is drawn below so it can move */}
        <ellipse cx={PERSON.x} cy={PERSON.y - 2} rx="80" ry="9" fill={ink} opacity="0.12" className="dark:fill-[#F5F5F5] dark:opacity-[0.07]" />
        <Person
          x={PERSON.x}
          y={PERSON.y}
          scale={PERSON.scale}
          skin={skins.deep}
          hair="short"
          top={palette.coral}
          bottom={palette.blueDeep}
          shoes={palette.yellow}
          look={0.6}
          leftArm={{ elbow: [-50, -182], hand: [-10, -204] }}
          rightArm={null}
        >
          <Phone x={-2} y={-222} width={30} height={54} rotate={-8}>
            <rect x="-10" y="-18" width="20" height="5" rx="2.5" fill={isPaid ? mint : yellow} />
            <rect x="-10" y="-9" width="14" height="3" rx="1.5" fill={ink} opacity=".25" />
            <rect x="-10" y="-2" width="18" height="3" rx="1.5" fill={ink} opacity=".25" />
          </Phone>
        </Person>

        {/* the tapping arm, holding the card: it dips to touch the pod */}
        <g transform={`translate(${SHOULDER.x} ${SHOULDER.y}) scale(${PERSON.scale})`}>
          <g ref={armRef}>
            <Card x={134} y={-2} width={86} rotate={-8} tone="ink" />
            {/* a faint light rim so the black card shows on a dark page */}
            <rect
              x={-43}
              y={-27.1}
              width={86}
              height={54.2}
              rx={6.5}
              transform="translate(134 -2) rotate(-8)"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
            <Arm shoulder={[0, 0]} pose={{ elbow: [50, 30], hand: [104, 4] }} sleeve={palette.coral} skin={skins.deep} />
          </g>
        </g>

        {/* what the phone shows, up close: the network's USSD prompt for the PIN, then its confirmation */}
        <AnimatePresence>
          {(isAsking || isPaid) && (
            <motion.g
              key="prompt"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.4, ease }}
            >
              <path
                d="M222 238C206 238 192 232 182 222"
                stroke={ink}
                strokeOpacity="0.35"
                strokeWidth="2"
                strokeDasharray="2 6"
                strokeLinecap="round"
                fill="none"
                className="dark:stroke-[#F5F5F5]"
              />
              <rect x="18" y="122" width="160" height="180" rx="12" fill={ink} opacity="0.14" />
              <rect x="14" y="114" width="160" height="180" rx="12" fill="#ffffff" stroke="#E6E9EE" strokeWidth="1.5" />
              <AnimatePresence mode="wait" initial={false}>
                {isPaid ? (
                  <motion.g key="paid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    {["Payment of GHS 12.00", "to AUNTIE AMA'S KITCHEN", "was successful."].map((line, index) => (
                      <text key={line} x="28" y={142 + index * 17} fontSize="10.5" fill={ink} style={font}>
                        {line}
                      </text>
                    ))}
                    <text x="28" y="202" fontSize="10.5" fill={muted} style={font}>
                      Ref: MT-48210
                    </text>
                    <text x="158" y="278" textAnchor="end" fontSize="10.5" fontWeight="700" letterSpacing="0.6" fill={ink} style={font}>
                      OK
                    </text>
                  </motion.g>
                ) : (
                  <motion.g key="ask" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    {["Pay GHS 12.00 to", "AUNTIE AMA'S KITCHEN", "via M-Tap.", "Enter PIN to confirm:"].map((line, index) => (
                      <text key={line} x="28" y={142 + index * 17} fontSize="10.5" fill={ink} style={font}>
                        {line}
                      </text>
                    ))}
                    <text x="28" y="226" fontSize="16" fontWeight="700" letterSpacing="4" fill={ink} style={font}>
                      {"*".repeat(pinCount)}
                    </text>
                    <rect x="28" y="234" width="132" height="2" rx="1" fill={ink} />
                    <text x="112" y="278" textAnchor="end" fontSize="10.5" fontWeight="700" letterSpacing="0.6" fill={muted} style={font}>
                      CANCEL
                    </text>
                    <text x="158" y="278" textAnchor="end" fontSize="10.5" fontWeight="700" letterSpacing="0.6" fill={ink} style={font}>
                      SEND
                    </text>
                  </motion.g>
                )}
              </AnimatePresence>
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
}
