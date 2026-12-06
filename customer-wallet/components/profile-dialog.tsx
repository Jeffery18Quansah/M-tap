"use client";

import ResponsiveSheet from "@/components/responsive-sheet";
import type { ProfileModel } from "@/models/customer";

import ProfileForm from "./profile-form";

interface ProfileDialogInterface {
  open: boolean;
  profile: ProfileModel;
  onOpenChange: (open: boolean) => void;
}

export default function ProfileDialog({ open, profile, onOpenChange }: ProfileDialogInterface) {
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange}>
      {/* The form mounts each time the sheet opens, so it always starts from the saved details. */}
      <ProfileForm profile={profile} onDone={() => onOpenChange(false)} />
    </ResponsiveSheet>
  );
}
