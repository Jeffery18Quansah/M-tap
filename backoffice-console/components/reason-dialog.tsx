"use client";

import ResponsiveSheet from "@/components/responsive-sheet";

import ReasonForm, { type ReasonFormInterface } from "./reason-form";

interface ReasonDialogInterface extends Omit<ReasonFormInterface, "onCancel"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// For actions the audit log must explain (unfreezing a tag, suspending a merchant…):
// asks for a written reason before running the action.
export default function ReasonDialog({ open, onOpenChange, ...formProps }: ReasonDialogInterface) {
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange}>
      {/* The form mounts each time the sheet opens, so it always starts empty. */}
      <ReasonForm {...formProps} onCancel={() => onOpenChange(false)} />
    </ResponsiveSheet>
  );
}
