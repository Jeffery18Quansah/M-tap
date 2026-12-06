"use client";

import ResponsiveSheet from "@/components/responsive-sheet";

import RegisterMerchantForm from "./register-merchant-form";

interface RegisterMerchantDialogInterface {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function RegisterMerchantDialog({ open, onOpenChange }: RegisterMerchantDialogInterface) {
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange}>
      {/* The form mounts each time the sheet opens, so it always starts empty. */}
      <RegisterMerchantForm onDone={() => onOpenChange(false)} />
    </ResponsiveSheet>
  );
}
