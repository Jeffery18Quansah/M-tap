"use client";

import { CheckIcon, CopyIcon, DownloadSimpleIcon, WarningIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";

import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { TerminalSecretModel } from "@/models/terminal";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";

interface SecretRevealInterface {
  title: string;
  secret: TerminalSecretModel;
  onDone: () => void;
}

// Shows a terminal's HMAC secret once. It's never stored, logged or shown again,
// so the only ways to keep it are copy or download.
export default function SecretReveal({ title, secret, onDone }: SecretRevealInterface) {
  // state
  const [hasCopied, setHasCopied] = useState(false);

  // variables
  const { terminal, hmac_secret } = secret;

  // functions
  const handleCopy = () => {
    navigator.clipboard
      .writeText(hmac_secret)
      .then(() => {
        setHasCopied(true);
        toast.success("Secret copied");
      })
      .catch(() => toast.error("Your browser blocked copying. Download the file instead."));
  };

  const handleDownload = () => {
    const file = [
      `# M-Tap terminal credentials, key version ${terminal.key_version}. Load onto the device, then delete this file.`,
      `MTAP_TERMINAL_ID=${terminal.terminal_identifier}`,
      `MTAP_HMAC_SECRET=${hmac_secret}`,
      "",
    ].join("\n");

    downloadBlob(new Blob([file], { type: "text/plain" }), `${terminal.terminal_identifier}-v${terminal.key_version}.env`);
  };

  return (
    <div className="flex flex-col gap-6">
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">{title}</DialogTitle>
        <DialogDescription>
          {terminal.terminal_identifier} for {terminal.business_name}, key version {terminal.key_version}. The
          terminal can&apos;t take payments until this key is loaded onto it.
        </DialogDescription>
      </DialogHeader>

      <div className="flex gap-3 rounded-2xl bg-warning-soft p-4 text-sm">
        <WarningIcon size={20} weight="fill" className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
        <p>
          <span className="font-semibold">This is the only time you&apos;ll see this secret.</span> Load it onto the
          device now. If it&apos;s lost, rotate the key to get a new one.
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium" id="hmac-secret-label">
          HMAC secret
        </p>
        <p
          aria-labelledby="hmac-secret-label"
          className="rounded-2xl border bg-muted px-4 py-3 font-mono text-sm leading-6 break-all select-all"
        >
          {hmac_secret}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="lg" className="bg-card" onClick={handleCopy}>
          {hasCopied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
          {hasCopied ? "Copied" : "Copy"}
        </Button>
        <Button variant="outline" size="lg" className="bg-card" onClick={handleDownload}>
          <DownloadSimpleIcon data-icon="inline-start" />
          Download
        </Button>
      </div>

      <DialogFooter className="flex-col gap-2 sm:flex-col">
        <Button size="lg" onClick={onDone}>
          I&apos;ve saved it
        </Button>
      </DialogFooter>
    </div>
  );
}
