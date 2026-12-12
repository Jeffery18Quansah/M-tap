"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { manualUidFormSchema, type ManualUidFormValues } from "@/schemas/activation";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatUidInput, normaliseUid } from "@/lib/token";
import { formatAsTyped } from "@/lib/format-as-typed";

interface ManualStepInterface {
  defaultUid?: string;
  isChecking: boolean;
  // Why the backend turned the card down (not one of ours, cancelled, frozen).
  errorMessage?: string;
  onChange: () => void;
  onSubmit: (uid: string) => void;
}

export default function ManualStep({ defaultUid = "", isChecking, errorMessage, onChange, onSubmit }: ManualStepInterface) {
  // hooks
  const form = useForm<ManualUidFormValues>({
    resolver: zodResolver(manualUidFormSchema),
    defaultValues: { uid: formatUidInput(defaultUid) },
  });

  // variables
  const fieldError = form.formState.errors.uid;
  const shownError = fieldError?.message ?? errorMessage;
  const uidField = form.register("uid");

  return (
    <form
      onSubmit={form.handleSubmit((values) => onSubmit(normaliseUid(values.uid)))}
      className="flex flex-col gap-7"
      noValidate
    >
      <StepHeading title="Type the code" description="You'll find it under the QR code on the packaging." />

      <Field data-invalid={Boolean(shownError)}>
        <FieldLabel htmlFor="tag-uid">Card code</FieldLabel>
        <Input
          id="tag-uid"
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          inputMode="text"
          placeholder="04A3 8CF2 1968 80"
          aria-invalid={Boolean(shownError)}
          className="h-13 rounded-2xl bg-card px-5 font-mono text-base tracking-widest uppercase"
          {...uidField}
          onChange={(event) => {
            formatAsTyped(event.target, formatUidInput, /[0-9a-f]/i);
            uidField.onChange(event);
            onChange();
          }}
        />
        {shownError ? (
          <FieldError errors={[{ message: shownError }]} />
        ) : (
          <FieldDescription>14 letters and numbers. We add the spaces for you.</FieldDescription>
        )}
      </Field>

      <Button type="submit" size="lg" disabled={isChecking}>
        {isChecking ? "Checking card…" : "Continue"}
      </Button>
    </form>
  );
}
