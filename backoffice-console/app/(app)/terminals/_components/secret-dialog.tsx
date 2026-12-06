"use client";

import ResponsiveSheet from "@/components/responsive-sheet";
import type { TerminalSecretModel } from "@/models/terminal";

import SecretReveal from "./secret-reveal";

interface SecretDialogInterface {
  secret: TerminalSecretModel | null;
  onClose: () => void;
}

// Shows the secret after a key rotation. Swiping, clicking outside or pressing Escape doesn't close it,
// so nobody loses the secret by accident; "I've saved it" is the only way out.
export default function SecretDialog({ secret, onClose }: SecretDialogInterface) {
  return (
    <ResponsiveSheet open={Boolean(secret)} onOpenChange={(open) => !open && onClose()} dismissible={false}>
      {secret && <SecretReveal title="New signing key" secret={secret} onDone={onClose} />}
    </ResponsiveSheet>
  );
}
