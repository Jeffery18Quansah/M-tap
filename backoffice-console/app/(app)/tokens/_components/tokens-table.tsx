"use client";

import { CaretLeftIcon, CaretRightIcon, StickerIcon } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TokenListQueryModel, TokenStatus } from "@/models/token";
import { formatNumber, maskMsisdn } from "@/lib/format";
import NativeSelect from "@/components/native-select";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import SearchInput from "@/components/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { tokenStatusDisplay } from "@/lib/status";
import StatusText from "@/components/status-text";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { tokenTypeLabel } from "@/lib/audit";
import { formatDate } from "@/lib/dates";
import { TOKEN_PAGE_SIZE } from "@/services/operations";
import { useTokenList } from "@/hooks";
import { cn } from "@/lib/utils";

import TokenPanel from "./token-panel";

const statuses = Object.keys(tokenStatusDisplay) as TokenStatus[];
const SEARCH_PAUSE_MS = 300;

// Every card and sticker we've made, whether it's in stock, linked, frozen or revoked.
// Links can open it searched for one card with ?uid=…; clicking a row opens that card's details.
export default function TokensTable() {
  // routes or navigation
  const searchParams = useSearchParams();
  const uid = searchParams.get("uid") ?? "";

  return <Tokens key={uid} initialSearch={uid} />;
}

function Tokens({ initialSearch }: { initialSearch: string }) {
  // state
  const [search, setSearch] = useState(initialSearch);
  const [query, setQuery] = useState<TokenListQueryModel>({ status: "", q: initialSearch, page: 1 });
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  // Kept separate from selectedUid so the panel keeps its content while it animates closed.
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // hooks
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useTokenList(query);

  // effect: search after a pause in typing, from the first page
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery((current) => (current.q === search ? current : { ...current, q: search, page: 1 })), SEARCH_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  // variables
  const hasFilters = Boolean(query.q.trim() || query.status);
  const firstRow = data ? (data.page - 1) * TOKEN_PAGE_SIZE + 1 : 0;

  return (
    <section aria-labelledby="tokens-title" className="flex flex-col gap-4 rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div>
        <h2 id="tokens-title" className="text-xl font-bold tracking-tight">
          All cards and stickers
        </h2>
        <p className="text-sm text-muted-foreground">Newest first. Search by card ID or the customer&apos;s phone number.</p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <SearchInput
          aria-label="Search by card ID or phone number"
          placeholder="Card ID or phone number"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="flex-1"
        />
        <NativeSelect
          aria-label="Status"
          value={query.status}
          onChange={(event) => setQuery((current) => ({ ...current, status: event.target.value as TokenStatus | "", page: 1 }))}
          className="sm:w-56"
        >
          <option value="">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {tokenStatusDisplay[status].label}
            </option>
          ))}
        </NativeSelect>
      </div>

      {isPending && <Skeleton className="h-72 rounded-2xl" aria-busy="true" aria-label="Loading cards" />}

      {isError && <ErrorMessage description={getErrorMessage(error, "We couldn't load the cards.")} onRetry={() => refetch()} />}

      {data?.tokens.length === 0 && (
        <StateMessage
          icon={<StickerIcon size={24} aria-hidden="true" />}
          title={hasFilters ? "No cards match" : "No cards yet"}
          description={hasFilters ? "Try another card ID, phone number or status." : "Cards appear here once they're added to stock."}
        />
      )}

      {data && data.tokens.length > 0 && (
        <>
          <div className={cn("transition-opacity", isPlaceholderData && "opacity-60")}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Card ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Customer</TableHead>
                  <TableHead className="hidden lg:table-cell">Type</TableHead>
                  <TableHead className="hidden xl:table-cell">Batch</TableHead>
                  <TableHead className="hidden sm:table-cell">Updated</TableHead>
                  <TableHead className="w-8">
                    <span className="sr-only">Open</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.tokens.map((token) => (
                  <TableRow
                    key={token.tag_uid}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedUid(token.tag_uid);
                      setIsPanelOpen(true);
                    }}
                  >
                    <TableCell className="py-3">
                      {/* A real button for keyboards; clicking anywhere on the row does the same. */}
                      <button
                        type="button"
                        className="rounded-md font-mono text-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                      >
                        {token.tag_uid}
                      </button>
                    </TableCell>
                    <TableCell>
                      <StatusText status={tokenStatusDisplay[token.status]} />
                    </TableCell>
                    <TableCell className="hidden tabular-nums md:table-cell">
                      {token.customer_msisdn ? maskMsisdn(token.customer_msisdn) : <span className="text-muted-foreground">Not linked</span>}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{tokenTypeLabel(token.token_type)}</TableCell>
                    <TableCell className="hidden max-w-48 truncate text-muted-foreground xl:table-cell">{token.batch_file_name ?? "—"}</TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDate(token.updated_at)}</TableCell>
                    <TableCell>
                      <CaretRightIcon size={16} className="text-muted-foreground" aria-hidden="true" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <nav aria-label="Pages" className="flex items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground tabular-nums">
              {formatNumber(firstRow)}–{formatNumber(firstRow + data.tokens.length - 1)} of {formatNumber(data.total)}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={data.page <= 1 || isPlaceholderData}
                onClick={() => setQuery((current) => ({ ...current, page: current.page - 1 }))}
              >
                <CaretLeftIcon />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={data.page >= data.page_count || isPlaceholderData}
                onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}
              >
                <CaretRightIcon />
              </Button>
            </div>
          </nav>
        </>
      )}

      <TokenPanel tagUid={selectedUid} open={isPanelOpen} onOpenChange={setIsPanelOpen} />
    </section>
  );
}
