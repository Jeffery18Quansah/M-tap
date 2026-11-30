"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";

import PairTerminalForm from "./pair-terminal-form";

interface PairTerminalDialogInterface {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PairTerminalDialog({ open, onOpenChange }: PairTerminalDialogInterface) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[1.75rem] p-6 sm:max-w-md">
        {/* The form mounts each time the dialog opens, so it always starts empty. */}
        <PairTerminalForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
