"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { TerminalSecretModel } from "@/models/terminal";

import SecretReveal from "./secret-reveal";

interface SecretDialogInterface {
  secret: TerminalSecretModel | null;
  onClose: () => void;
}

// Shows the secret after a key rotation. Clicking outside or pressing Escape doesn't close it,
// so nobody loses the secret by accident; "I've saved it" is the only way out.
export default function SecretDialog({ secret, onClose }: SecretDialogInterface) {
  return (
    <Dialog open={Boolean(secret)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        onInteractOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => event.preventDefault()}
        className="rounded-[1.75rem] p-6 sm:max-w-md"
      >
        {secret && <SecretReveal title="New signing key" secret={secret} onDone={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
