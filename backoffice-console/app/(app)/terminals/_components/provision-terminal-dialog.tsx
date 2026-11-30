"use client";

import { useState } from "react";

import type { TerminalSecretModel } from "@/models/terminal";
import { Dialog, DialogContent } from "@/components/ui/dialog";

import ProvisionTerminalForm from "./provision-terminal-form";
import SecretReveal from "./secret-reveal";

interface ProvisionTerminalDialogInterface {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ProvisionTerminalDialog({ open, onOpenChange }: ProvisionTerminalDialogInterface) {
  // state
  const [secret, setSecret] = useState<TerminalSecretModel | null>(null);

  // functions
  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) setSecret(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        // While the secret is showing, only "I've saved it" closes the dialog.
        showCloseButton={!secret}
        onInteractOutside={(event) => secret && event.preventDefault()}
        onEscapeKeyDown={(event) => secret && event.preventDefault()}
        className="rounded-[1.75rem] p-6 sm:max-w-md"
      >
        {secret ? (
          <SecretReveal title="Terminal provisioned" secret={secret} onDone={() => handleOpenChange(false)} />
        ) : (
          // The form mounts each time the dialog opens, so it always starts empty.
          <ProvisionTerminalForm onProvisioned={setSecret} onCancel={() => handleOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}
