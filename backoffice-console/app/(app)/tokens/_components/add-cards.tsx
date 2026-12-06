"use client";

import { ContactlessPaymentIcon, QrCodeIcon } from "@phosphor-icons/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import CardScanner, { type ScanMode } from "./card-scanner";
import { canUseCamera } from "@/lib/qr-reader";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { parseUidCsv } from "@/lib/token-csv";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { useUploadTokenBatch } from "@/hooks";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { InventoryTokenType } from "@/models/token";

const tokenTypeOptions: { value: InventoryTokenType; label: string }[] = [
  { value: "PVC_CARD", label: "Cards" },
  { value: "PHYSICAL_TAG", label: "Stickers" },
];

// The batch name shown in the batches table, e.g. "added-in-console-2026-12-06.csv".
function batchFileName(): string {
  return `added-in-console-${new Date().toISOString().slice(0, 10)}.csv`;
}

const noopSubscribe = () => () => {};

// Adds cards we've made to stock by typing or pasting their IDs (or tapping them on a USB NFC reader,
// which types each ID followed by Enter). Only cards in stock can be linked by customers.
export default function AddCards() {
  // state
  const [text, setText] = useState("");
  const [tokenType, setTokenType] = useState<InventoryTokenType>("PVC_CARD");
  const [scanMode, setScanMode] = useState<ScanMode | null>(null);
  // The latest text, so quick scans in a row each see the IDs added before them.
  const textRef = useRef(text);

  // hooks
  const uploadBatch = useUploadTokenBatch();
  // Checked after hydration: the server can't know what the browser supports.
  const hasCamera = useSyncExternalStore(noopSubscribe, canUseCamera, () => false);
  const hasNfc = useSyncExternalStore(noopSubscribe, () => typeof window.NDEFReader === "function", () => false);

  // variables
  // Commas, spaces between IDs and new lines all separate IDs. The "tag_uid" line stops the
  // parser treating the first ID as a header row.
  const parsed = parseUidCsv(`tag_uid\n${text.replace(/[,;\t]+/g, "\n")}`);
  const hasInput = text.trim().length > 0;
  const problemCount = parsed.invalid.length + parsed.duplicates.length;
  const noun = tokenType === "PVC_CARD" ? "card" : "sticker";

  // functions
  const updateText = (value: string) => {
    textRef.current = value;
    setText(value);
  };

  // Adds a scanned ID to the list, unless it's already there.
  const handleFound = (uid: string): boolean => {
    const current = textRef.current;
    if (current.toUpperCase().split(/[^0-9A-F]+/).includes(uid)) return false;
    updateText(current.trim() ? `${current.trimEnd()}
${uid}` : uid);
    uploadBatch.reset();
    return true;
  };

  const handleAdd = () => {
    uploadBatch.mutate(
      { uids: parsed.valid, file_name: batchFileName(), token_type: tokenType },
      {
        onSuccess: ({ batch }) => {
          toast.success(
            `${formatNumber(batch.accepted)} ${batch.accepted === 1 ? noun : `${noun}s`} added to stock` +
              (batch.skipped > 0 ? `. ${formatNumber(batch.skipped)} already in stock, skipped.` : ""),
          );
          updateText("");
        },
      },
    );
  };

  return (
    <section aria-labelledby="add-title" className="flex flex-col gap-5 rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div>
        <h2 id="add-title" className="text-xl font-bold tracking-tight">
          Add cards we&apos;ve made
        </h2>
        <p className="text-sm text-muted-foreground">Customers can only link cards that are in stock.</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">What are you adding?</legend>
        <div className="grid grid-cols-2 gap-2 sm:max-w-xs">
          {tokenTypeOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-center justify-center rounded-full border px-4 py-2 text-sm font-medium transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                tokenType === option.value ? "border-foreground bg-foreground text-background" : "hover:border-foreground/30",
              )}
            >
              <input
                type="radio"
                name="add-token-type"
                value={option.value}
                checked={tokenType === option.value}
                onChange={() => setTokenType(option.value)}
                disabled={uploadBatch.isPending}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      {scanMode ? (
        <CardScanner mode={scanMode} onFound={handleFound} onDone={() => setScanMode(null)} />
      ) : (
        (hasCamera || hasNfc) && (
          <div className="flex flex-wrap gap-2">
            {hasCamera && (
              <Button variant="outline" onClick={() => setScanMode("qr")} disabled={uploadBatch.isPending}>
                <QrCodeIcon aria-hidden="true" />
                Scan QR codes
              </Button>
            )}
            {hasNfc && (
              <Button variant="outline" onClick={() => setScanMode("nfc")} disabled={uploadBatch.isPending}>
                <ContactlessPaymentIcon aria-hidden="true" />
                Tap cards
              </Button>
            )}
          </div>
        )
      )}

      <Field>
        <FieldLabel htmlFor="card-ids">Card IDs</FieldLabel>
        <textarea
          id="card-ids"
          value={text}
          onChange={(event) => {
            uploadBatch.reset();
            updateText(event.target.value);
          }}
          rows={5}
          spellCheck={false}
          autoComplete="off"
          placeholder={"04A38CF2196880\n04B71D0A2C5591"}
          disabled={uploadBatch.isPending}
          className="w-full rounded-2xl border bg-card px-4 py-3 font-mono text-sm uppercase outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <FieldDescription>
          One per line, or separated by commas. Scanned and tapped cards appear here. With a USB NFC reader, click here and tap each card.
        </FieldDescription>
      </Field>

      {hasInput && (
        <p role="status" className="text-sm">
          <span className="font-semibold">
            {formatNumber(parsed.valid.length)} ready
          </span>
          {problemCount > 0 && (
            <span className="text-destructive">
              {" · "}
              {formatNumber(problemCount)} left out (
              {[...parsed.invalid, ...parsed.duplicates]
                .slice(0, 3)
                .map((problem) => problem.value)
                .join(", ")}
              {problemCount > 3 ? "…" : ""}): not a 14-character ID, or listed twice
            </span>
          )}
        </p>
      )}

      {uploadBatch.error && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(uploadBatch.error, "We couldn't add those cards. Please try again.")}
        </p>
      )}

      <Button
        size="lg"
        className="sm:self-start"
        onClick={handleAdd}
        disabled={parsed.valid.length === 0 || parsed.isTooLarge || uploadBatch.isPending}
      >
        {uploadBatch.isPending
          ? "Adding…"
          : `Add ${parsed.valid.length > 0 ? `${formatNumber(parsed.valid.length)} ` : ""}${parsed.valid.length === 1 ? noun : `${noun}s`} to stock`}
      </Button>
    </section>
  );
}
