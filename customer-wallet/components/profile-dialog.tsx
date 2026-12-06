"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { ProfileModel } from "@/models/customer";

import ProfileForm from "./profile-form";

interface ProfileDialogInterface {
  open: boolean;
  profile: ProfileModel;
  onOpenChange: (open: boolean) => void;
}

export default function ProfileDialog({ open, profile, onOpenChange }: ProfileDialogInterface) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[1.75rem] p-6 sm:max-w-md">
        {/* The form mounts each time the dialog opens, so it always starts from the saved details. */}
        <ProfileForm profile={profile} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
