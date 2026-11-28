"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { manualUidFormSchema, type ManualUidFormValues } from "@/schemas/activation";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normaliseUid } from "@/lib/token";

interface ManualStepInterface {
  onSubmit: (uid: string) => void;
}

export default function ManualStep({ onSubmit }: ManualStepInterface) {
  // hooks
  const form = useForm<ManualUidFormValues>({
    resolver: zodResolver(manualUidFormSchema),
    defaultValues: { uid: "" },
  });

  // variables
  const fieldError = form.formState.errors.uid;

  return (
    <form
      onSubmit={form.handleSubmit((values) => onSubmit(normaliseUid(values.uid)))}
      className="flex flex-col gap-7"
      noValidate
    >
      <StepHeading title="Type the code" description="You'll find it under the QR code on the packaging." />

      <Field data-invalid={Boolean(fieldError)}>
        <FieldLabel htmlFor="tag-uid">Card code</FieldLabel>
        <Input
          id="tag-uid"
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="04A38CF2196880"
          aria-invalid={Boolean(fieldError)}
          className="h-13 rounded-2xl bg-card px-5 font-mono text-base tracking-widest uppercase"
          {...form.register("uid")}
        />
        {fieldError ? (
          <FieldError errors={[fieldError]} />
        ) : (
          <FieldDescription>14 letters and numbers. Spaces and dashes are fine.</FieldDescription>
        )}
      </Field>

      <Button type="submit" size="lg">
        Continue
      </Button>
    </form>
  );
}
