"use client";

import { CaretRightIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Image from "next/image";

import { isTerminalOnline, terminalKindLabels, terminalStatusDisplay } from "@/lib/terminal";
import type { TerminalModel } from "@/models/terminal";
import StatusText from "@/components/status-text";
import { formatLastSeen } from "@/lib/dates";
import { cn } from "@/lib/utils";

const illustrations = {
  POD: { src: "/illustrations/merchant/pod.svg", background: "bg-success-soft" },
  SOFTPOS: { src: "/illustrations/merchant/softpos.svg", background: "bg-info-soft" },
};

// Shared by the card and the details panel. Terminals that can't take payments right now
// (offline or paused) go grey so they stand out from the working ones.
export function getTerminalLook(terminal: TerminalModel, now: number) {
  const look = illustrations[terminal.kind];
  const isWorking = terminal.status === "ACTIVE" && isTerminalOnline(terminal.last_heartbeat, now);

  return { src: look.src, background: isWorking ? look.background : "bg-muted", isMuted: !isWorking };
}

// A one-line hint for terminals that need attention, or null if all is well.
export function terminalHint(terminal: TerminalModel, now: number): string | null {
  if (terminal.status === "PAUSED") return "Payments are paused. Resume to take taps again.";
  if (isTerminalOnline(terminal.last_heartbeat, now)) return null;

  return terminal.kind === "POD"
    ? "Check the pod is switched on and connected to Wi-Fi."
    : "Open the M-Tap app on the phone and check it's online.";
}

interface TerminalCardInterface {
  terminal: TerminalModel;
  index: number;
  now: number;
  paidTapsToday: number;
  onSelect: () => void;
}

export default function TerminalCard({ terminal, index, now, paidTapsToday, onSelect }: TerminalCardInterface) {
  // variables
  const look = getTerminalLook(terminal, now);
  const hint = terminalHint(terminal, now);

  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Manage ${terminal.terminal_identifier}`}
        className="flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] border bg-card text-left transition-shadow hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <div className={cn("flex h-36 w-full items-center justify-center sm:h-40", look.background)}>
          <Image
            src={look.src}
            alt=""
            width={320}
            height={240}
            loading={index < 3 ? "eager" : "lazy"}
            className={cn("w-40 sm:w-48", look.isMuted && "opacity-50 grayscale")}
          />
        </div>

        <div className="flex w-full flex-1 flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold tracking-tight">{terminal.terminal_identifier}</h3>
              <p className="text-sm text-muted-foreground">{terminalKindLabels[terminal.kind]}</p>
            </div>
            <StatusText status={terminalStatusDisplay(terminal, now)} />
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Last seen</dt>
              <dd className="font-medium">{formatLastSeen(terminal.last_heartbeat, now)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Paid taps today</dt>
              <dd className="font-medium tabular-nums">{paidTapsToday}</dd>
            </div>
          </dl>

          {hint && <p className="text-sm text-muted-foreground">{hint}</p>}

          {/* Makes it obvious the card opens something. */}
          <span className="mt-auto flex items-center gap-1 text-sm font-semibold">
            Manage
            <CaretRightIcon size={14} weight="bold" aria-hidden="true" />
          </span>
        </div>
      </button>
    </motion.div>
  );
}
