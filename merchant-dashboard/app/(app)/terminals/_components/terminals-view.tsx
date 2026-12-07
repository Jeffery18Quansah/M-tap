"use client";

import { DeviceTabletIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { useNow, useSession, useTerminals, useTodaysTaps } from "@/hooks";
import { canManage } from "@/models/merchant";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/page-header";
import { isTerminalOnline } from "@/lib/terminal";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import FadeIn from "@/components/fade-in";
import { supportEmail, supportMailto } from "@/lib/site";

import PairTerminalDialog from "./pair-terminal-dialog";
import PairTerminalTile from "./pair-terminal-tile";
import TerminalStats from "./terminal-stats";
import TerminalPanel from "./terminal-panel";
import TerminalCard from "./terminal-card";

export default function TerminalsView() {
  // state
  const [isPairing, setIsPairing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Kept separate from selectedId so the panel keeps its content while it animates closed.
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // hooks
  const { data: session } = useSession();
  const { data: terminals, isPending, isError, error, refetch } = useTerminals();
  const { data: taps } = useTodaysTaps();
  // Ticks every 15 s so "Last seen" and Online/Offline stay current.
  const now = useNow();

  // variables
  // Pairing is for owners and managers.
  const canPair = canManage(session?.role);
  const onlineCount = terminals?.filter((terminal) => isTerminalOnline(terminal.last_heartbeat, now)).length ?? 0;

  // Paid taps per terminal today, from the same data the Live page uses.
  const paidTapsByTerminal = new Map<string, number>();
  taps
    ?.filter((tap) => tap.settlement_state === "SETTLED")
    .forEach((tap) => paidTapsByTerminal.set(tap.terminal_id, (paidTapsByTerminal.get(tap.terminal_id) ?? 0) + 1));

  // Read from the latest list, so the panel updates as soon as a terminal is paused or resumed.
  const selectedTerminal = terminals?.find((terminal) => terminal.id === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-8">
      <FadeIn>
        <PageHeader
          title="Terminals"
          description="Your counter pods."
          action={
            canPair && (
            <Button
              variant="outline"
              size="lg"
              className="bg-card max-sm:size-12 max-sm:px-0"
              onClick={() => setIsPairing(true)}
              aria-label="Pair a terminal"
            >
              <PlusIcon data-icon="inline-start" />
              <span className="max-sm:hidden">Pair terminal</span>
            </Button>
            )
          }
        />
      </FadeIn>

      {isPending && (
        <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading terminals">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-24 rounded-3xl" />
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-80 rounded-[1.75rem]" />
            ))}
          </div>
        </div>
      )}

      {isError && (
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage
            description={getErrorMessage(error, "We couldn't load your terminals.")}
            onRetry={() => refetch()}
          />
        </div>
      )}

      {terminals?.length === 0 && (
        <div className="rounded-[1.75rem] border bg-card">
          <StateMessage
            icon={<DeviceTabletIcon size={24} aria-hidden="true" />}
            title="No terminals yet"
            description={
              canPair
                ? "Pair a counter pod to start taking M-Tap payments."
                : "Ask the business owner or a manager to pair a counter pod."
            }
            action={
              canPair && (
                <div className="flex flex-wrap justify-center gap-2">
                  <Button className="rounded-full" onClick={() => setIsPairing(true)}>
                    Pair a terminal
                  </Button>
                  <Button asChild variant="outline" className="rounded-full">
                    <a href={supportMailto("pod", session?.business_name)}>Request a pod</a>
                  </Button>
                </div>
              )
            }
          />
        </div>
      )}

      {terminals && terminals.length > 0 && (
        <>
          <FadeIn delay={0.05}>
            <TerminalStats online={onlineCount} offline={terminals.length - onlineCount} total={terminals.length} />
          </FadeIn>

          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {terminals.map((terminal, index) => (
              <li key={terminal.id}>
                <TerminalCard
                  terminal={terminal}
                  index={index}
                  now={now}
                  paidTapsToday={paidTapsByTerminal.get(terminal.terminal_identifier) ?? 0}
                  onSelect={() => {
                    setSelectedId(terminal.id);
                    setIsPanelOpen(true);
                  }}
                />
              </li>
            ))}
            {canPair && (
              <li>
                <PairTerminalTile index={terminals.length} onClick={() => setIsPairing(true)} />
              </li>
            )}
          </ul>

          {canPair && (
            <p className="text-sm text-muted-foreground">
              Need another pod?{" "}
              <a
                href={supportMailto("pod", session?.business_name)}
                className="font-medium text-foreground underline underline-offset-4"
              >
                Email {supportEmail}
              </a>
            </p>
          )}
        </>
      )}

      <PairTerminalDialog open={isPairing} onOpenChange={setIsPairing} />

      <TerminalPanel
        terminal={selectedTerminal}
        now={now}
        paidTapsToday={selectedTerminal ? (paidTapsByTerminal.get(selectedTerminal.terminal_identifier) ?? 0) : 0}
        open={isPanelOpen && Boolean(selectedTerminal)}
        onOpenChange={setIsPanelOpen}
      />
    </div>
  );
}
