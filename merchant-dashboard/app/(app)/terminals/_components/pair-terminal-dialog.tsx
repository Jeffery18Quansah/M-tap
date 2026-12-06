"use client";

import ResponsiveSheet from "@/components/responsive-sheet";

import PairTerminalForm from "./pair-terminal-form";

interface PairTerminalDialogInterface {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PairTerminalDialog({ open, onOpenChange }: PairTerminalDialogInterface) {
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange}>
      {/* The form mounts each time the sheet opens, so it always starts empty. */}
      <PairTerminalForm onDone={() => onOpenChange(false)} />
    </ResponsiveSheet>
  );
}
