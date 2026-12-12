"use client";

import { BankIcon, DeviceMobileIcon, type Icon } from "@phosphor-icons/react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { payoutMethodLabels, providersFor } from "@/lib/payout-providers";
import { payoutFormSchema, type PayoutFormValues } from "@/schemas/payout";
import type { PayoutMethod, ResolvePayoutPayload } from "@/models/payout";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPhoneInput, toGhanaE164 } from "@/lib/phone";
import { formatAsTyped } from "@/lib/format-as-typed";
import { useBankProviders } from "@/hooks/use-payouts";
import { cn } from "@/lib/utils";

// Bank account numbers: digits only, 16 at most, in groups of four.
function formatBankAccountInput(raw: string): string {
  return (
    raw
      .replace(/\D/g, "")
      .slice(0, 16)
      .match(/.{1,4}/g)
      ?.join(" ") ?? ""
  );
}

const methodIcons: Record<PayoutMethod, Icon> = { MOMO: DeviceMobileIcon, BANK: BankIcon };

interface DetailsStepInterface {
  // Filled in when coming back from the confirm step, so nothing has to be retyped.
  initialValues: ResolvePayoutPayload | null;
  isChecking: boolean;
  errorMessage?: string;
  onSubmit: (payload: ResolvePayoutPayload) => void;
}

export default function DetailsStep({ initialValues, isChecking, errorMessage, onSubmit }: DetailsStepInterface) {
  // hooks
  const form = useForm<PayoutFormValues>({
    resolver: zodResolver(payoutFormSchema),
    defaultValues: initialValues
      ? {
          ...initialValues,
          account_number:
            initialValues.method === "MOMO" ? `0${initialValues.account_number.slice(3)}` : initialValues.account_number,
        }
      : { method: "MOMO", provider_code: "", account_number: "" },
  });
  const method = useWatch({ control: form.control, name: "method" });

  // variables
  const { errors } = form.formState;
  const accountField = form.register("account_number");
  const banks = useBankProviders();
  const providers = providersFor(method, banks);

  // functions
  const handleSubmit = (values: PayoutFormValues) => {
    // MoMo numbers are sent as 233XXXXXXXXX; bank numbers without spaces.
    const account_number =
      values.method === "MOMO" ? (toGhanaE164(values.account_number) ?? "") : values.account_number.replace(/\s/g, "");

    onSubmit({ method: values.method, provider_code: values.provider_code, account_number });
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-7" noValidate>
      <StepHeading title="Where should we send your money?" description="Payouts go to an account in your business's name." />

      {/* Mobile money or bank */}
      <Controller
        control={form.control}
        name="method"
        render={({ field }) => (
          <div role="radiogroup" aria-label="Payout method" className="grid grid-cols-2 gap-3">
            {(["MOMO", "BANK"] as PayoutMethod[]).map((option) => {
              const isSelected = field.value === option;
              const IconComponent = methodIcons[option];

              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    field.onChange(option);
                    // A MoMo network isn't a valid bank (and vice versa), so clear the choice.
                    form.setValue("provider_code", "");
                    form.clearErrors();
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 p-4 text-left font-heading font-bold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    isSelected ? "border-foreground bg-accent/50" : "border-border hover:border-foreground/30",
                  )}
                >
                  <IconComponent size={24} weight="duotone" aria-hidden="true" />
                  {payoutMethodLabels[option]}
                </button>
              );
            })}
          </div>
        )}
      />

      {/* Network or bank */}
      <Field data-invalid={Boolean(errors.provider_code)}>
        <FieldLabel htmlFor="provider">{method === "MOMO" ? "Mobile network" : "Bank"}</FieldLabel>
        <select
          id="provider"
          aria-invalid={Boolean(errors.provider_code)}
          className="h-13 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          {...form.register("provider_code")}
        >
          <option value="">{method === "MOMO" ? "Choose a network" : "Choose a bank"}</option>
          {providers.map((provider) => (
            <option key={provider.code} value={provider.code}>
              {provider.name}
            </option>
          ))}
        </select>
        <FieldError errors={[errors.provider_code]} />
      </Field>

      <Field data-invalid={Boolean(errors.account_number)}>
        <FieldLabel htmlFor="account-number">{method === "MOMO" ? "Mobile money number" : "Account number"}</FieldLabel>
        <Input
          id="account-number"
          type={method === "MOMO" ? "tel" : "text"}
          inputMode="numeric"
          autoComplete="off"
          placeholder={method === "MOMO" ? "024 123 4567" : "1234567890123"}
          aria-invalid={Boolean(errors.account_number)}
          className="h-13 rounded-2xl bg-card px-5 text-base tabular-nums"
          {...accountField}
          onChange={(event) => {
            formatAsTyped(event.target, method === "MOMO" ? formatPhoneInput : formatBankAccountInput, /\d/);
            accountField.onChange(event);
          }}
        />
        {errors.account_number ? (
          <FieldError errors={[errors.account_number]} />
        ) : (
          <FieldDescription>We&apos;ll show you the name on the account before anything is saved.</FieldDescription>
        )}
      </Field>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isChecking}>
        {isChecking ? "Checking account…" : "Continue"}
      </Button>
    </form>
  );
}
