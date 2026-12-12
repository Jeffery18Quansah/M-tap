"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { linkNumberFormSchema, type LinkNumberFormValues } from "@/schemas/linking";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { formatLocalPhone, formatPhoneInput, toGhanaE164 } from "@/lib/phone";
import { formatAsTyped } from "@/lib/format-as-typed";
import type { MomoNetwork } from "@/models/linking";
import { networkForPhone } from "@/lib/networks";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { maskUid } from "@/lib/token";

import NetworkBadge from "./network-badge";

export interface LinkDetails {
  phone_number: string;
  network: MomoNetwork;
}

interface NumberStepInterface {
  uid: string;
  // Signed-in customers link new tags to the number they signed in with.
  fixedPhone: string | null;
  defaults: Partial<LinkDetails>;
  onSubmit: (details: LinkDetails) => void;
}

export default function NumberStep({ uid, fixedPhone, defaults, onSubmit }: NumberStepInterface) {
  // hooks
  const form = useForm<LinkNumberFormValues>({
    resolver: zodResolver(linkNumberFormSchema),
    defaultValues: {
      phone: fixedPhone ? formatLocalPhone(fixedPhone) : defaults.phone_number ? formatLocalPhone(defaults.phone_number) : "",
      network: defaults.network ?? (fixedPhone ? (networkForPhone(fixedPhone) ?? undefined) : undefined),
    },
  });
  const phone = useWatch({ control: form.control, name: "phone" });
  const detectedNetwork = phone.replace(/\D/g, "").length >= 3 ? networkForPhone(phone) : null;

  // The number decides the network, so pick it as soon as the prefix is typed.
  useEffect(() => {
    const detected = phone.replace(/\D/g, "").length >= 3 ? networkForPhone(phone) : null;
    if (detected && form.getValues("network") !== detected) {
      form.setValue("network", detected, { shouldValidate: form.formState.isSubmitted });
    }
  }, [phone, form]);

  // variables
  const { errors } = form.formState;

  // functions
  const handleSubmit = (values: LinkNumberFormValues) => {
    const phone_number = toGhanaE164(values.phone);
    if (phone_number) onSubmit({ phone_number, network: values.network });
  };

  const phoneField = form.register("phone");

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-7" noValidate>
      <StepHeading
        title="Which number pays?"
        description={
          <>
            Tag <span className="font-medium text-foreground tabular-nums">{maskUid(uid)}</span> will be linked to this
            mobile money number. One tag, one number.
          </>
        }
      />

      {fixedPhone ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border bg-card py-3 pr-3 pl-5 text-sm">
          <span className="flex flex-col">
            <span className="text-xs text-muted-foreground">Your number</span>
            <span className="font-semibold tabular-nums">{formatLocalPhone(fixedPhone)}</span>
          </span>
          <NetworkBadge network={networkForPhone(fixedPhone)} />
        </div>
      ) : (
        <Field data-invalid={Boolean(errors.phone)}>
          <FieldLabel htmlFor="link-phone">Mobile money number</FieldLabel>
          <div className="relative">
            <Input
              id="link-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="024 123 4567"
              aria-invalid={Boolean(errors.phone)}
              className="h-13 rounded-2xl bg-card pr-36 pl-5 text-base"
              {...phoneField}
              onChange={(event) => {
                formatAsTyped(event.target, formatPhoneInput, /\d/);
                phoneField.onChange(event);
              }}
            />
            <NetworkBadge
              network={detectedNetwork}
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
            />
          </div>
          {errors.phone ? (
            <FieldError errors={[errors.phone]} />
          ) : (
            <FieldDescription>We&apos;ll charge the network your number is on.</FieldDescription>
          )}
        </Field>
      )}

      <Button type="submit" size="lg">
        Continue
      </Button>
    </form>
  );
}
