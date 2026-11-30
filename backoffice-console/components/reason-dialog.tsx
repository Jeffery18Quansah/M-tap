"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";

import ReasonForm, { type ReasonFormInterface } from "./reason-form";

interface ReasonDialogInterface extends Omit<ReasonFormInterface, "onCancel"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// For actions the audit log must explain (unfreezing a tag, suspending a merchant…):
// asks for a written reason before running the action.
export default function ReasonDialog({ open, onOpenChange, ...formProps }: ReasonDialogInterface) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[1.75rem] p-6 sm:max-w-md">
        {/* The form mounts each time the dialog opens, so it always starts empty. */}
        <ReasonForm {...formProps} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
