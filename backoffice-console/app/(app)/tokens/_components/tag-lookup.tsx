"use client";

import { ClipboardTextIcon, MagnifyingGlassIcon, ProhibitIcon, StickerIcon } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import Link from "next/link";

import { isValidUid, normaliseUid } from "@/lib/token-csv";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import StateMessage from "@/components/state-message";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDayAndTime } from "@/lib/dates";
import { tokenStatusDisplay } from "@/lib/status";
import StatusText from "@/components/status-text";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { Input } from "@/components/ui/input";
import { maskMsisdn } from "@/lib/format";
import { tokenTypeLabel } from "@/lib/audit";
import { useRevokeTag, useTagLookup } from "@/hooks";
import ReasonDialog from "@/components/reason-dialog";
import { routes } from "@/routes";

export default function TagLookup() {
  // state
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [searchedUid, setSearchedUid] = useState<string | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);

  // hooks
  const { data: tag, isFetching, isError, error, refetch } = useTagLookup(searchedUid);
  const revokeTag = useRevokeTag();

  // functions
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const uid = normaliseUid(input);

    if (!isValidUid(uid)) {
      setInputError("Enter the 14-character UID, e.g. 04A38CF2196880.");
      return;
    }

    setInputError(null);
    setSearchedUid(uid);
  };

  const handleRevokeOpenChange = (open: boolean) => {
    setIsRevoking(open);
    if (!open) revokeTag.reset();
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
    <section aria-labelledby="lookup-title" className="flex flex-col gap-5 rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div>
        <h2 id="lookup-title" className="text-xl font-bold tracking-tight">
          Look up a tag
        </h2>
        <p className="text-sm text-muted-foreground">Check where a card or sticker is in its life, by its UID.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2" noValidate>
        <Field data-invalid={Boolean(inputError)}>
          <FieldLabel htmlFor="tag-uid" className="sr-only">
            Tag UID
          </FieldLabel>
          <div className="flex gap-2">
            <Input
              id="tag-uid"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              placeholder="04A38CF2196880"
              aria-invalid={Boolean(inputError)}
              className="h-12 flex-1 rounded-2xl bg-card px-4 font-mono uppercase"
            />
            <Button type="submit" size="lg" className="max-sm:size-12 max-sm:px-0" aria-label="Look up tag">
              <MagnifyingGlassIcon data-icon="inline-start" />
              <span className="max-sm:hidden">Look up</span>
            </Button>
          </div>
          {inputError && <FieldError>{inputError}</FieldError>}
        </Field>
      </form>

      {searchedUid && isFetching && <Skeleton className="h-48 rounded-3xl" aria-busy="true" aria-label="Looking up tag" />}

      {searchedUid && !isFetching && isError && (
        <ErrorMessage description={getErrorMessage(error, "We couldn't look up that tag.")} onRetry={() => refetch()} />
      )}

      {searchedUid && !isFetching && tag === null && (
        <StateMessage
          icon={<StickerIcon size={24} aria-hidden="true" />}
          title="Tag not found"
          description={`${searchedUid} isn't in the inventory. It may not have been uploaded in a batch yet.`}
        />
      )}

      {searchedUid && !isFetching && tag && (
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
          <div className="flex flex-col gap-2 sm:flex-row">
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
                onClick={() => setIsRevoking(true)}
              >
                <ProhibitIcon data-icon="inline-start" />
                Revoke card
              </Button>
            )}
          </div>
        </div>
      )}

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
    </section>
  );
}
