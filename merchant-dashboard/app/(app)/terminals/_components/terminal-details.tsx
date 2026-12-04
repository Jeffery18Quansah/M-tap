"use client";

import { LinkBreakIcon, PauseIcon, PlayIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";

import { DrawerClose, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { connectionDisplay, terminalKindLabels } from "@/lib/terminal";
import { useSession, useSetTerminalPaused, useUnpairTerminal } from "@/hooks";
import { canManage } from "@/models/merchant";
import StepTransition from "@/components/step-transition";
import { formatDate, formatLastSeen } from "@/lib/dates";
import type { TerminalModel } from "@/models/terminal";
import StatusText from "@/components/status-text";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";

import { getTerminalLook, terminalHint } from "./terminal-card";

interface TerminalDetailsInterface {
  terminal: TerminalModel;
  now: number;
  paidTapsToday: number;
  onClose: () => void;
}

export default function TerminalDetails({ terminal, now, paidTapsToday, onClose }: TerminalDetailsInterface) {
  // state
  const [isConfirmingUnpair, setIsConfirmingUnpair] = useState(false);

  // hooks
  const { data: session } = useSession();
  const setPaused = useSetTerminalPaused();
  const unpair = useUnpairTerminal();

  // variables
  const look = getTerminalLook(terminal, now);
  const hint = terminalHint(terminal, now);
  const isPaused = terminal.status === "PAUSED";
  const name = terminal.terminal_identifier;
  // Cashiers can see terminals but only owners and managers can pause or unpair them.
  const canChange = canManage(session?.role);

  // functions
  const handlePauseToggle = () => {
    setPaused.mutate(
      { id: terminal.id, paused: !isPaused },
      {
        onSuccess: () => toast.success(isPaused ? `${name} is taking payments again` : `Payments paused on ${name}`),
        onError: (error) => toast.error(getErrorMessage(error, "That didn't work. Please try again.")),
      },
    );
  };

  const handleUnpair = () => {
    unpair.mutate(
      { id: terminal.id },
      {
        onSuccess: () => {
          toast.success(`${name} unpaired`);
          onClose();
        },
      },
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 sm:p-5">
      <div className={cn("relative flex h-44 shrink-0 items-center justify-center overflow-hidden rounded-[1.75rem]", look.background)}>
        <Image
          src={look.src}
          alt=""
          width={320}
          height={240}
          className={cn("w-52", look.isMuted && "opacity-50 grayscale")}
        />
        <DrawerClose asChild>
          <Button variant="secondary" size="icon" className="absolute top-3 right-3 rounded-full" aria-label="Close">
            <XIcon size={18} />
          </Button>
        </DrawerClose>
      </div>

      <StepTransition stepKey={isConfirmingUnpair ? "confirm" : "details"}>
        {isConfirmingUnpair ? (
          <div className="flex flex-col gap-6 pt-6">
            <div>
              <DrawerTitle className="font-heading text-2xl font-bold">Unpair {name}?</DrawerTitle>
              <DrawerDescription className="mt-2">
                It stops taking payments straight away and is removed from your account. To use it again, contact
                M-Tap support to set it up for pairing. If you only need a break, pause payments instead.
              </DrawerDescription>
            </div>
            {unpair.error && (
              <p role="alert" className="text-sm text-destructive">
                {getErrorMessage(unpair.error, "We couldn't unpair it. Please try again.")}
              </p>
            )}
            <div className="flex flex-col gap-2">
              <Button
                size="lg"
                onClick={handleUnpair}
                disabled={unpair.isPending}
                className="bg-destructive text-white hover:bg-destructive/90"
              >
                {unpair.isPending ? "Unpairing…" : "Unpair terminal"}
              </Button>
              <Button size="lg" variant="ghost" onClick={() => setIsConfirmingUnpair(false)} disabled={unpair.isPending}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 pt-6">
            <div>
              <DrawerTitle className="font-heading text-2xl font-bold">{name}</DrawerTitle>
              <DrawerDescription>{terminalKindLabels[terminal.kind]}</DrawerDescription>
            </div>

            <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Payments</dt>
                <dd>
                  <StatusText status={isPaused ? { label: "Paused", tone: "info" } : { label: "Accepting", tone: "success" }} />
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Connection</dt>
                <dd>
                  <StatusText status={connectionDisplay(terminal.last_heartbeat, now)} />
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Last seen</dt>
                <dd className="font-medium">{formatLastSeen(terminal.last_heartbeat, now)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Paid taps today</dt>
                <dd className="font-medium tabular-nums">{paidTapsToday}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">{terminal.kind === "POD" ? "Firmware" : "App version"}</dt>
                <dd className="font-medium">v{terminal.firmware_version}</dd>
              </div>
              {terminal.hardware_mac && (
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-muted-foreground">MAC address</dt>
                  <dd className="font-mono text-xs font-medium leading-5">{terminal.hardware_mac}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Paired</dt>
                <dd className="font-medium">{formatDate(terminal.paired_at)}</dd>
              </div>
            </dl>

            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}

            {canChange && (
            <div className="flex flex-col gap-2">
              <Button
                size="lg"
                variant={isPaused ? "default" : "outline"}
                onClick={handlePauseToggle}
                disabled={setPaused.isPending}
              >
                {isPaused ? <PlayIcon data-icon="inline-start" /> : <PauseIcon data-icon="inline-start" />}
                {isPaused ? "Resume payments" : "Pause payments"}
              </Button>
              <Button
                size="lg"
                variant="ghost"
                onClick={() => setIsConfirmingUnpair(true)}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LinkBreakIcon data-icon="inline-start" />
                Unpair terminal
              </Button>
            </div>
            )}
          </div>
        )}
      </StepTransition>
    </div>
  );
}
