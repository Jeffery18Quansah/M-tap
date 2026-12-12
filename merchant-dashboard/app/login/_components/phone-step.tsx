"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { phoneFormSchema, type PhoneFormValues } from "@/schemas/auth";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPhoneInput, toGhanaE164 } from "@/lib/phone";
import { formatAsTyped } from "@/lib/format-as-typed";

interface PhoneStepInterface {
  isSubmitting: boolean;
  errorMessage?: string;
  onSubmit: (e164: string) => void;
}

export default function PhoneStep({ isSubmitting, errorMessage, onSubmit }: PhoneStepInterface) {
  // hooks
  const form = useForm<PhoneFormValues>({
    resolver: zodResolver(phoneFormSchema),
    defaultValues: { phone: "" },
  });

  // variables
  const fieldError = form.formState.errors.phone;

  const phoneField = form.register("phone");

  return (
    <form
      onSubmit={form.handleSubmit((values) => {
        const e164 = toGhanaE164(values.phone);
        if (e164) onSubmit(e164);
      })}
      className="flex flex-col gap-7"
      noValidate
    >
      <StepHeading title="Welcome back" description="Sign in with the mobile number registered to your business." />

      <Field data-invalid={Boolean(fieldError)}>
        <FieldLabel htmlFor="phone">Business phone number</FieldLabel>
        <Input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="024 123 4567"
          autoFocus
          aria-invalid={Boolean(fieldError)}
          className="h-13 rounded-2xl bg-card px-5 text-base"
          {...phoneField}
          onChange={(event) => {
            formatAsTyped(event.target, formatPhoneInput, /\d/);
            phoneField.onChange(event);
          }}
        />
        <FieldError errors={[fieldError]} />
      </Field>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending code…" : "Continue"}
      </Button>
    </form>
  );
}
