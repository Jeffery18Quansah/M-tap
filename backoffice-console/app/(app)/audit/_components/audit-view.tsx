"use client";

import { ClipboardTextIcon } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import type { ActorType, AuditQueryModel, EntityType } from "@/models/audit";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import FadeIn from "@/components/fade-in";
import { useAuditLogs } from "@/hooks";

import AuditFilters, { type AuditFilterValues } from "./audit-filters";
import AuditTable from "./audit-table";

const emptyFilters: AuditFilterValues = { search: "", entityType: "", action: "", actorType: "", from: "", to: "" };

// Other pages link here with ?entity_id=… to open the trail for one tag, merchant or terminal,
// and notifications with ?action=… (e.g. AUTH_FAILED) to open one kind of event.
// The key restarts the filters whenever that link changes (e.g. clicking "Audit logs" in the sidebar).
export default function AuditView() {
  // routes or navigation
  const searchParams = useSearchParams();

  // variables
  const entityId = searchParams.get("entity_id") ?? "";
  const action = searchParams.get("action") ?? "";

  return <AuditLog key={`${entityId}|${action}`} initialSearch={entityId} initialAction={action} />;
}

interface AuditLogInterface {
  initialSearch: string;
  initialAction: string;
}

function AuditLog({ initialSearch, initialAction }: AuditLogInterface) {
  // state
  const [filters, setFilters] = useState<AuditFilterValues>({ ...emptyFilters, search: initialSearch, action: initialAction });
  // The search box waits for a pause in typing before asking the server.
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);

  // variables
  const query: AuditQueryModel = {
    q: debouncedSearch.trim() || undefined,
    entity_type: (filters.entityType || undefined) as EntityType | undefined,
    action: filters.action || undefined,
    actor_type: (filters.actorType || undefined) as ActorType | undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
  };
  const hasFilters = Object.values(filters).some(Boolean);

  // api
  const { data, isPending, isError, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useAuditLogs(query);
  const entries = data?.pages.flatMap((page) => page.items) ?? [];

  // effect
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 300);

    return () => clearTimeout(timer);
  }, [filters.search]);

  return (
    <>
      <FadeIn>
        <PageHeader
          title="Audit logs"
          description="Every action on the switch, by people and by the system. The log can't be edited."
        />
      </FadeIn>

      <FadeIn delay={0.03}>
        <AuditFilters
          values={filters}
          onChange={setFilters}
          onClear={hasFilters ? () => setFilters(emptyFilters) : undefined}
        />
      </FadeIn>

      {isPending && <Skeleton className="h-96 rounded-[1.75rem]" aria-busy="true" aria-label="Loading audit logs" />}

      {isError && (
        <div className="rounded-[1.75rem] border bg-card">
          <ErrorMessage description={getErrorMessage(error, "We couldn't load the audit logs.")} onRetry={() => refetch()} />
        </div>
      )}

      {data && entries.length === 0 && (
        <div className="rounded-[1.75rem] border bg-card">
          <StateMessage
            icon={<ClipboardTextIcon size={24} aria-hidden="true" />}
            title="No entries match"
            description="Try a wider date range or fewer filters."
            action={
              hasFilters ? (
                <Button variant="outline" className="rounded-full" onClick={() => setFilters(emptyFilters)}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </div>
      )}

      {entries.length > 0 && (
        <FadeIn delay={0.06} className="flex flex-col items-center gap-4">
          <AuditTable entries={entries} />
          {hasNextPage ? (
            <Button variant="outline" size="lg" className="bg-card" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
              {isFetchingNextPage ? "Loading…" : "Load more"}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              That&apos;s everything: {entries.length} {entries.length === 1 ? "entry" : "entries"}.
            </p>
          )}
        </FadeIn>
      )}
    </>
  );
}
