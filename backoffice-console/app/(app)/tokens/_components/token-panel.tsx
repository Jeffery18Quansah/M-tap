"use client";

import { ClipboardTextIcon, ProhibitIcon, StickerIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";

import ResponsiveSheet, { SheetDescription, SheetHeader, SheetTitle } from "@/components/responsive-sheet";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDayAndTime } from "@/lib/dates";
import { tokenStatusDisplay } from "@/lib/status";
import StatusText from "@/components/status-text";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { maskMsisdn } from "@/lib/format";
import { tokenTypeLabel } from "@/lib/audit";
import { useRevokeTag, useTagLookup } from "@/hooks";
import ReasonDialog from "@/components/reason-dialog";
import { routes } from "@/routes";

interface TokenPanelInterface {
  // The card to show; kept while the panel animates closed.
  tagUid: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// One card's details, opened from a row in the cards table, with its audit trail and Revoke.
export default function TokenPanel({ tagUid, open, onOpenChange }: TokenPanelInterface) {
  // state
  const [isRevoking, setIsRevoking] = useState(false);

  // hooks
  const { data: tag, isPending, isError, error, refetch } = useTagLookup(tagUid);
  const revokeTag = useRevokeTag();

  // functions
  const handleRevokeOpenChange = (nextOpen: boolean) => {
    setIsRevoking(nextOpen);
    if (!nextOpen) revokeTag.reset();
  };

  // The panel closes first, so the reason sheet never sits on top of it.
  const handleStartRevoke = () => {
    onOpenChange(false);
    setIsRevoking(true);
  };

  const handleRevoke = (reason: string) => {
    if (!tag) return;

    revokeTag.mutate(
      { tag_uid: tag.tag_uid, reason },
      {
        onSuccess: () => {
          toast.success(`${tag.tag_uid} is revoked`);
          handleRevokeOpenChange(false);
        },
      },
    );
  };

  return (
    <>
      <ResponsiveSheet open={open} onOpenChange={onOpenChange}>
        <SheetHeader>
          <SheetTitle className="font-mono">{tagUid}</SheetTitle>
          <SheetDescription>Where this card or sticker is in its life.</SheetDescription>
        </SheetHeader>

        {isPending && <Skeleton className="h-72 rounded-3xl" aria-busy="true" aria-label="Loading card" />}

        {isError && <ErrorMessage description={getErrorMessage(error, "We couldn't load that card.")} onRetry={() => refetch()} />}

        {tag === null && (
          <StateMessage
            icon={<StickerIcon size={24} aria-hidden="true" />}
            title="Card not found"
            description={`${tagUid} isn't in the inventory.`}
          />
        )}

        {tag && (
        <div className="flex flex-col gap-3">
          <dl className="divide-y rounded-3xl border px-5 text-sm">
            <div className="flex justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">UID</dt>
              <dd className="font-mono font-semibold">{tag.tag_uid}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <StatusText status={tokenStatusDisplay[tag.status]} />
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Type</dt>
              <dd className="font-medium">{tokenTypeLabel(tag.token_type)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Batch</dt>
              <dd className="max-w-48 truncate font-mono text-xs leading-5 font-medium">{tag.batch_file_name ?? "None"}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Customer</dt>
              <dd className="font-medium tabular-nums">{tag.customer_msisdn ? maskMsisdn(tag.customer_msisdn) : "Not linked"}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Activated</dt>
              <dd className="font-medium">{tag.activated_at ? formatDayAndTime(tag.activated_at) : "Not yet"}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Unconfirmed prompts</dt>
              <dd className="font-medium tabular-nums">{tag.failed_prompt_count}</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-2">
            <Button asChild variant="outline" size="lg" className="bg-card">
              <Link href={routes.auditFor(tag.tag_uid)}>
                <ClipboardTextIcon data-icon="inline-start" />
                View audit trail
              </Link>
            </Button>
            {tag.status !== "REVOKED" && (
              <Button
                variant="outline"
                size="lg"
                className="bg-card text-destructive hover:text-destructive"
                onClick={handleStartRevoke}
              >
                <ProhibitIcon data-icon="inline-start" />
                Revoke card
              </Button>
            )}
          </div>
        </div>
      )}
      </ResponsiveSheet>

      <ReasonDialog
        open={isRevoking}
        onOpenChange={handleRevokeOpenChange}
        title={`Revoke ${tag?.tag_uid ?? "card"}?`}
        description={
          tag?.customer_msisdn
            ? "This can't be undone. The card stops paying straight away and can't be linked again. The customer keeps their account and can link a new card."
            : "This can't be undone. The card can't be linked or used to pay. Use it for cards that are lost, stolen, damaged or never sold."
        }
        confirmLabel="Revoke card"
        isDestructive
        isPending={revokeTag.isPending}
        errorMessage={revokeTag.error ? getErrorMessage(revokeTag.error, "We couldn't revoke that card.") : undefined}
        onConfirm={handleRevoke}
      />
    </>
  );
}
