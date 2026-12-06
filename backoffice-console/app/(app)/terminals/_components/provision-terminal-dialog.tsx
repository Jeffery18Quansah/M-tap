"use client";

import { useState } from "react";

import type { TerminalSecretModel } from "@/models/terminal";
import ResponsiveSheet from "@/components/responsive-sheet";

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
    // While the secret is showing, only "I've saved it" closes the sheet.
    <ResponsiveSheet open={open} onOpenChange={handleOpenChange} dismissible={!secret}>
      {secret ? (
        <SecretReveal title="Terminal provisioned" secret={secret} onDone={() => handleOpenChange(false)} />
      ) : (
        // The form mounts each time the sheet opens, so it always starts empty.
        <ProvisionTerminalForm onProvisioned={setSecret} onCancel={() => handleOpenChange(false)} />
      )}
    </ResponsiveSheet>
  );
}
