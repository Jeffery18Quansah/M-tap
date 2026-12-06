"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/responsive-sheet";
import { profileFormSchema, type ProfileFormValues } from "@/schemas/profile";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import type { ProfileModel } from "@/models/customer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api-error";
import { useUpdateProfile } from "@/hooks";

const inputClass = "h-12 rounded-2xl px-4 text-base md:text-base";

interface ProfileFormInterface {
  profile: ProfileModel;
  onDone: () => void;
}

export default function ProfileForm({ profile, onDone }: ProfileFormInterface) {
  // hooks
  const updateProfile = useUpdateProfile();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: profile,
  });

  // variables
  const { errors } = form.formState;

  // functions
  const handleSubmit = (values: ProfileFormValues) => {
    updateProfile.mutate(values, {
      onSuccess: () => {
        toast.success("Your details are saved");
        onDone();
      },
    });
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6" noValidate>
      <SheetHeader>
        <SheetTitle className="text-xl font-bold">Edit your info</SheetTitle>
        <SheetDescription>We use these to greet you in the Wallet. Shops never see them.</SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-5">
        <Field data-invalid={Boolean(errors.full_name)}>
          <FieldLabel htmlFor="full-name">Full name</FieldLabel>
          <Input
            id="full-name"
            autoComplete="name"
            placeholder="Ama Serwaa Mensah"
            aria-invalid={Boolean(errors.full_name)}
            className={inputClass}
            {...form.register("full_name")}
          />
          <FieldError errors={[errors.full_name]} />
        </Field>

        <Field data-invalid={Boolean(errors.preferred_name)}>
          <FieldLabel htmlFor="preferred-name">What should we call you?</FieldLabel>
          <Input
            id="preferred-name"
            autoComplete="nickname"
            placeholder="Ama"
            aria-invalid={Boolean(errors.preferred_name)}
            className={inputClass}
            {...form.register("preferred_name")}
          />
          {errors.preferred_name ? (
            <FieldError errors={[errors.preferred_name]} />
          ) : (
            <FieldDescription>Leave it empty to use your first name.</FieldDescription>
          )}
        </Field>

      </div>

      {updateProfile.error && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(updateProfile.error, "We couldn't save your details.")}
        </p>
      )}

      {/* shadcn reverses footer buttons on phones; keep Save first everywhere. */}
      <SheetFooter>
        <Button type="submit" size="lg" disabled={updateProfile.isPending}>
          {updateProfile.isPending ? "Saving…" : "Save"}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onDone}>
          Cancel
        </Button>
      </SheetFooter>
    </form>
  );
}
