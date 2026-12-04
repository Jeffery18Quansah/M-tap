"use client";

import { FileCsvIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { useState, type ChangeEvent, type DragEvent } from "react";
import { toast } from "sonner";

import { MAX_BATCH_ROWS, parseUidCsv, type ParsedUidFile } from "@/lib/token-csv";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { useUploadTokenBatch } from "@/hooks";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { InventoryTokenType } from "@/models/token";

// 2 MB is roughly 130,000 UIDs, well above one factory batch.
const MAX_FILE_BYTES = 2 * 1024 * 1024;

const tokenTypeOptions: { value: InventoryTokenType; label: string }[] = [
  { value: "PVC_CARD", label: "Cards" },
  { value: "PHYSICAL_TAG", label: "Stickers" },
];

interface CheckedFile {
  name: string;
  parsed: ParsedUidFile;
}

function batchNoun(tokenType: InventoryTokenType, count: number): string {
  if (tokenType === "PVC_CARD") return count === 1 ? "card" : "cards";
  return count === 1 ? "sticker" : "stickers";
}

export default function BatchUpload() {
  // state
  const [file, setFile] = useState<CheckedFile | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [tokenType, setTokenType] = useState<InventoryTokenType>("PVC_CARD");

  // hooks
  const uploadBatch = useUploadTokenBatch();

  // variables
  const problems = file ? [...file.parsed.invalid, ...file.parsed.duplicates].sort((a, b) => a.line - b.line) : [];
  const canUpload = Boolean(file && file.parsed.valid.length > 0 && !file.parsed.isTooLarge);

  // functions
  const handleFile = (selected: File | undefined) => {
    uploadBatch.reset();
    setFile(null);

    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setFileError("Choose a .csv file.");
      return;
    }

    if (selected.size > MAX_FILE_BYTES) {
      setFileError("That file is over 2 MB. Split it into smaller batches.");
      return;
    }

    selected
      .text()
      .then((text) => {
        setFileError(null);
        setFile({ name: selected.name, parsed: parseUidCsv(text) });
      })
      .catch(() => setFileError("We couldn't read that file. Try saving it again as CSV."));
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0]);
    // Lets the same file be chosen again after a change.
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  const handleUpload = () => {
    if (!file) return;

    uploadBatch.mutate(
      { uids: file.parsed.valid, file_name: file.name, token_type: tokenType },
      {
        onSuccess: ({ batch }) => {
          toast.success(
            `${formatNumber(batch.accepted)} ${batch.accepted === 1 ? "tag" : "tags"} added from ${batch.file_name}` +
              (batch.skipped > 0
                ? `. ${formatNumber(batch.skipped)} ${batch.skipped === 1 ? "was" : "were"} already registered and skipped.`
                : ""),
          );
          setFile(null);
        },
      },
    );
  };

  return (
    <section aria-labelledby="upload-title" className="flex flex-col gap-5 rounded-[1.75rem] border bg-card p-5 sm:p-6">
      <div>
        <h2 id="upload-title" className="text-xl font-bold tracking-tight">
          Upload a factory batch
        </h2>
        <p className="text-sm text-muted-foreground">
          A CSV with one UID per line. We check it here first; nothing is sent until you confirm.
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">What&apos;s in this batch?</legend>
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
                name="token-type"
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

      {!file && (
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-3 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            isDragging ? "border-foreground bg-accent/50" : "hover:border-foreground/30",
          )}
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <UploadSimpleIcon size={22} weight="bold" aria-hidden="true" />
          </span>
          <span className="font-medium">Drop a CSV here, or choose a file</span>
          <span className="text-sm text-muted-foreground">Up to {formatNumber(MAX_BATCH_ROWS)} UIDs, 2 MB</span>
          <input type="file" accept=".csv,text/csv" onChange={handleInputChange} className="sr-only" />
        </label>
      )}

      {fileError && (
        <p role="alert" className="text-sm text-destructive">
          {fileError}
        </p>
      )}

      {file && (
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <FileCsvIcon size={28} weight="duotone" className="shrink-0 text-muted-foreground" aria-hidden="true" />
            <p className="min-w-0 truncate font-medium">{file.name}</p>
          </div>

          <dl className="grid grid-cols-3 gap-3">
            <div className="flex flex-col-reverse rounded-2xl bg-muted px-4 py-3">
              <dt className="text-sm text-success">Ready</dt>
              <dd className="font-heading text-2xl font-extrabold tabular-nums">{formatNumber(file.parsed.valid.length)}</dd>
            </div>
            <div className="flex flex-col-reverse rounded-2xl bg-muted px-4 py-3">
              <dt className={cn("text-sm", file.parsed.invalid.length > 0 ? "text-destructive" : "text-muted-foreground")}>
                Invalid
              </dt>
              <dd className="font-heading text-2xl font-extrabold tabular-nums">{formatNumber(file.parsed.invalid.length)}</dd>
            </div>
            <div className="flex flex-col-reverse rounded-2xl bg-muted px-4 py-3">
              <dt className={cn("text-sm", file.parsed.duplicates.length > 0 ? "text-warning" : "text-muted-foreground")}>
                Duplicates
              </dt>
              <dd className="font-heading text-2xl font-extrabold tabular-nums">{formatNumber(file.parsed.duplicates.length)}</dd>
            </div>
          </dl>

          {problems.length > 0 && (
            <div className="text-sm">
              <p className="mb-2 font-medium">These lines will be left out:</p>
              <ul className="divide-y rounded-2xl border">
                {problems.slice(0, 5).map((problem) => (
                  <li key={problem.line} className="flex justify-between gap-4 px-4 py-2.5">
                    <span className="min-w-0 truncate font-mono text-xs leading-5">
                      Line {problem.line}: {problem.value}
                    </span>
                    <span className="shrink-0 text-muted-foreground">{problem.reason}</span>
                  </li>
                ))}
              </ul>
              {problems.length > 5 && (
                <p className="mt-2 text-muted-foreground">and {formatNumber(problems.length - 5)} more.</p>
              )}
            </div>
          )}

          {file.parsed.valid.length === 0 && (
            <p role="alert" className="text-sm text-destructive">
              No valid UIDs in this file. Check it has one 14-character UID per line.
            </p>
          )}

          {file.parsed.isTooLarge && (
            <p role="alert" className="text-sm text-destructive">
              This file has more than {formatNumber(MAX_BATCH_ROWS)} UIDs. Split it into smaller batches.
            </p>
          )}

          {uploadBatch.error && (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(uploadBatch.error, "The upload failed. Please try again.")}
            </p>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button size="lg" onClick={handleUpload} disabled={!canUpload || uploadBatch.isPending}>
              {uploadBatch.isPending
                ? "Uploading…"
                : `Upload ${formatNumber(file.parsed.valid.length)} ${batchNoun(tokenType, file.parsed.valid.length)}`}
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setFile(null)} disabled={uploadBatch.isPending}>
              Choose a different file
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
