"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";

import LimitForm from "./limit-form";

interface LimitDialogInterface {
  open: boolean;
  currentLimit: number;
  onOpenChange: (open: boolean) => void;
}

export default function LimitDialog({ open, currentLimit, onOpenChange }: LimitDialogInterface) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[1.75rem] p-6 sm:max-w-md">
        {/* The form mounts each time the dialog opens, so it always starts from the saved limit. */}
        <LimitForm currentLimit={currentLimit} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
