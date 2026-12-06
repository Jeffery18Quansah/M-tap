"use client";

import ResponsiveSheet from "@/components/responsive-sheet";

import LimitForm from "./limit-form";

interface LimitDialogInterface {
  open: boolean;
  currentLimit: number;
  onOpenChange: (open: boolean) => void;
}

export default function LimitDialog({ open, currentLimit, onOpenChange }: LimitDialogInterface) {
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange}>
      {/* The form mounts each time the sheet opens, so it always starts from the saved limit. */}
      <LimitForm currentLimit={currentLimit} onDone={() => onOpenChange(false)} />
    </ResponsiveSheet>
  );
}
