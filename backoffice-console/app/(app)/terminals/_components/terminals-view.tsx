"use client";

import { DeviceTabletIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";

import type { TerminalSecretModel } from "@/models/terminal";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import SearchInput from "@/components/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow, useTerminals } from "@/hooks";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import FadeIn from "@/components/fade-in";
import { isOnline } from "@/lib/status";

import ProvisionTerminalDialog from "./provision-terminal-dialog";
import TerminalsTable from "./terminals-table";
import TerminalPanel from "./terminal-panel";
import SecretDialog from "./secret-dialog";

export default function TerminalsView() {
  // state
  const [search, setSearch] = useState("");
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Kept separate from selectedId so the panel keeps its content while it animates closed.
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  // A freshly rotated key. Held only in memory, only until the dialog closes.
  const [rotatedSecret, setRotatedSecret] = useState<TerminalSecretModel | null>(null);

  // hooks
  const { data: terminals, isPending, isError, error, refetch } = useTerminals();
  // Ticks every 15 s so Online/Offline stays current.
  const now = useNow();

  // variables
  const query = search.trim().toLowerCase();
  const filteredTerminals =
    terminals?.filter(
      (terminal) =>
        !query ||
        terminal.terminal_identifier.toLowerCase().includes(query) ||
        terminal.business_name.toLowerCase().includes(query) ||
        terminal.merchant_code.toLowerCase().includes(query) ||
        (terminal.hardware_mac ?? "").toLowerCase().includes(query),
    ) ?? [];
  // Paused and unpaired terminals aren't expected to check in, so only active ones count as offline.
  const offlineCount =
    terminals?.filter((terminal) => terminal.status === "ACTIVE" && !isOnline(terminal, now)).length ?? 0;
  const selectedTerminal = terminals?.find((terminal) => terminal.id === selectedId) ?? null;

  return (
    <>
      <FadeIn>
        <PageHeader
          title="Terminals"
          description={
            terminals
              ? `${terminals.length} provisioned · ${offlineCount} offline right now.`
              : "Every pod and SoftPOS phone bound to a merchant."
          }
          action={
            <Button
              variant="outline"
              size="lg"
              className="bg-card max-sm:size-12 max-sm:px-0"
              onClick={() => setIsProvisioning(true)}
              aria-label="Provision a terminal"
            >
              <PlusIcon data-icon="inline-start" />
              <span className="max-sm:hidden">Provision terminal</span>
            </Button>
          }
        />
      </FadeIn>

      <FadeIn delay={0.03}>
        <SearchInput
          aria-label="Search terminals"
          placeholder="Search by terminal, merchant or MAC"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="sm:max-w-sm"
        />
      </FadeIn>

      {isPending && <Skeleton className="h-96 rounded-[1.75rem]" aria-busy="true" aria-label="Loading terminals" />}

      {isError && (
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage description={getErrorMessage(error, "We couldn't load terminals.")} onRetry={() => refetch()} />
        </div>
      )}

      {terminals && filteredTerminals.length === 0 && (
        <div className="rounded-[1.75rem] border bg-card">
          <StateMessage
            icon={<DeviceTabletIcon size={24} aria-hidden="true" />}
            title={terminals.length === 0 ? "No terminals yet" : "No terminals match"}
            description={
              terminals.length === 0
                ? "Provision a pod to bind it to a merchant and give it its signing key."
                : "Try a different terminal, merchant or MAC address."
            }
          />
        </div>
      )}

      {filteredTerminals.length > 0 && (
        <FadeIn delay={0.06}>
          <TerminalsTable
            terminals={filteredTerminals}
            now={now}
            onSelect={(terminal) => {
              setSelectedId(terminal.id);
              setIsPanelOpen(true);
            }}
          />
        </FadeIn>
      )}

      <ProvisionTerminalDialog open={isProvisioning} onOpenChange={setIsProvisioning} />

      <TerminalPanel
        terminal={selectedTerminal}
        now={now}
        open={isPanelOpen && Boolean(selectedTerminal)}
        onOpenChange={setIsPanelOpen}
        onRotated={(secret) => {
          setIsPanelOpen(false);
          setRotatedSecret(secret);
        }}
      />

      <SecretDialog secret={rotatedSecret} onClose={() => setRotatedSecret(null)} />
    </>
  );
}
