"use client";

import { ArrowsClockwiseIcon, ClipboardTextIcon, DeviceTabletIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";
import Link from "next/link";

import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import type { TerminalModel, TerminalSecretModel } from "@/models/terminal";
import { isOnline, offlineDisplay, onlineDisplay, terminalStatusDisplay } from "@/lib/status";
import { useMediaQuery, useRotateTerminalKey } from "@/hooks";
import StepTransition from "@/components/step-transition";
import { formatDate, formatLastSeen } from "@/lib/dates";
import StatusText from "@/components/status-text";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { routes } from "@/routes";

interface TerminalPanelInterface {
  terminal: TerminalModel | null;
  now: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRotated: (secret: TerminalSecretModel) => void;
}

// Same panel pattern as the other apps. Desktop: slides in from the right. Phone: slides up.
export default function TerminalPanel({ terminal, now, open, onOpenChange, onRotated }: TerminalPanelInterface) {
  // hooks
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isDesktop ? "right" : "bottom"}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[92dvh] data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md">
        {/* Mounts on each open, so the panel always starts on the details view. */}
        {terminal && <TerminalDetails terminal={terminal} now={now} onRotated={onRotated} />}
      </DrawerContent>
    </Drawer>
  );
}

interface TerminalDetailsInterface {
  terminal: TerminalModel;
  now: number;
  onRotated: (secret: TerminalSecretModel) => void;
}

function TerminalDetails({ terminal, now, onRotated }: TerminalDetailsInterface) {
  // state
  const [isConfirmingRotate, setIsConfirmingRotate] = useState(false);

  // hooks
  const rotateKey = useRotateTerminalKey();

  // variables
  const online = isOnline(terminal, now);
  const statusDisplay = terminalStatusDisplay[terminal.status] ?? (online ? onlineDisplay : offlineDisplay);
  const name = terminal.terminal_identifier;

  // functions
  const handleRotate = () => {
    rotateKey.mutate({ id: terminal.id }, { onSuccess: onRotated });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 sm:p-5">
      <div className="relative flex items-center gap-4 rounded-[1.75rem] bg-accent p-5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <DeviceTabletIcon size={26} weight="duotone" aria-hidden="true" />
        </span>
        <div className="min-w-0 pr-10">
          <DrawerTitle className="font-mono text-2xl font-bold">{name}</DrawerTitle>
          <DrawerDescription className="text-accent-foreground/70">{terminal.business_name}</DrawerDescription>
        </div>
        <DrawerClose asChild>
          <Button variant="secondary" size="icon" className="absolute top-3 right-3 rounded-full" aria-label="Close">
            <XIcon size={18} />
          </Button>
        </DrawerClose>
      </div>

      <StepTransition stepKey={isConfirmingRotate ? "confirm" : "details"}>
        {isConfirmingRotate ? (
          <div className="flex flex-col gap-6 pt-6">
            <div>
              <p className="font-heading text-2xl font-bold">Rotate the signing key?</p>
              <p className="mt-2 text-sm text-muted-foreground">
                The current key (version {terminal.key_version}) stops working straight away, so {name} can&apos;t take
                payments until the new secret is loaded onto it. You&apos;ll see the new secret once, so have the device
                ready.
              </p>
            </div>
            {rotateKey.error && (
              <p role="alert" className="text-sm text-destructive">
                {getErrorMessage(rotateKey.error, "We couldn't rotate the key. Please try again.")}
              </p>
            )}
            <div className="flex flex-col gap-2">
              <Button size="lg" onClick={handleRotate} disabled={rotateKey.isPending}>
                {rotateKey.isPending ? "Rotating…" : "Rotate key"}
              </Button>
              <Button size="lg" variant="ghost" onClick={() => setIsConfirmingRotate(false)} disabled={rotateKey.isPending}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6 pt-6">
            <dl className="divide-y rounded-3xl border bg-card px-5 text-sm">
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Connection</dt>
                <dd>
                  <StatusText status={statusDisplay} />
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Last heartbeat</dt>
                <dd className="font-medium">{terminal.last_heartbeat ? formatLastSeen(terminal.last_heartbeat, now) : "Never"}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Merchant code</dt>
                <dd className="font-mono text-xs leading-5 font-medium">{terminal.merchant_code}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">MAC address</dt>
                <dd className="font-mono text-xs leading-5 font-medium">{terminal.hardware_mac ?? "None (SoftPOS)"}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Signing key</dt>
                <dd className="font-medium tabular-nums">
                  Version {terminal.key_version}
                  {terminal.key_rotated_at && ` · ${formatDate(terminal.key_rotated_at)}`}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Provisioned</dt>
                <dd className="font-medium">{formatDate(terminal.created_at)}</dd>
              </div>
            </dl>

            {!online && terminal.status === "ACTIVE" && (
              <p className="text-sm text-muted-foreground">
                No heartbeat for over 2 minutes. Ask the merchant to check the pod has power and Wi-Fi.
              </p>
            )}

            <div className="flex flex-col gap-2">
              <Button size="lg" onClick={() => setIsConfirmingRotate(true)}>
                <ArrowsClockwiseIcon data-icon="inline-start" />
                Rotate signing key
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-card">
                <Link href={routes.auditFor(terminal.terminal_identifier)}>
                  <ClipboardTextIcon data-icon="inline-start" />
                  View audit trail
                </Link>
              </Button>
            </div>
          </div>
        )}
      </StepTransition>
    </div>
  );
}
