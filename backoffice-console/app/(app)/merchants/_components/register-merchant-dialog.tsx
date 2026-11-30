"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";

import RegisterMerchantForm from "./register-merchant-form";

interface RegisterMerchantDialogInterface {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function RegisterMerchantDialog({ open, onOpenChange }: RegisterMerchantDialogInterface) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[1.75rem] p-6 sm:max-w-md">
        {/* The form mounts each time the dialog opens, so it always starts empty. */}
        <RegisterMerchantForm onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
