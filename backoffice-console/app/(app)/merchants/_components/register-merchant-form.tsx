"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { registerMerchantFormSchema, type RegisterMerchantFormValues } from "@/schemas/operations";
import { SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/responsive-sheet";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { Input } from "@/components/ui/input";
import { useRegisterMerchant } from "@/hooks";
import { formatPhoneInput, toGhanaE164 } from "@/lib/phone";
import { formatAsTyped } from "@/lib/format-as-typed";

interface RegisterMerchantFormInterface {
  onDone: () => void;
}

const inputClassName = "h-12 rounded-2xl bg-card px-4";

export default function RegisterMerchantForm({ onDone }: RegisterMerchantFormInterface) {
  // hooks
  const registerMerchant = useRegisterMerchant();
  const form = useForm<RegisterMerchantFormValues>({
    resolver: zodResolver(registerMerchantFormSchema),
    defaultValues: { business_name: "", merchant_code: "", settlement_msisdn: "" },
  });

  // variables
  const { errors } = form.formState;

  // functions
  const handleSubmit = (values: RegisterMerchantFormValues) => {
    registerMerchant.mutate(
      {
        business_name: values.business_name,
        merchant_code: values.merchant_code || undefined,
        // The schema already checked this converts.
        settlement_msisdn: toGhanaE164(values.settlement_msisdn) ?? "",
      },
      {
        onSuccess: (merchant) => {
          toast.success(
            `${merchant.business_name} is registered as ${merchant.merchant_code}` +
              (merchant.resolved_account_name ? `. Payouts go to ${merchant.resolved_account_name}.` : "."),
          );
          onDone();
        },
      },
    );
  };

  const phoneField = form.register("settlement_msisdn");

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6" noValidate>
      <SheetHeader>
        <SheetTitle className="text-xl font-bold">Register a merchant</SheetTitle>
        <SheetDescription>
          Only register a business you have already vetted: it&apos;s active straight away. M-Tap checks the MoMo
          number with Paystack and sets up the merchant&apos;s payout split.
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-5">
        <Field data-invalid={Boolean(errors.business_name)}>
          <FieldLabel htmlFor="business-name">Business name</FieldLabel>
          <Input
            id="business-name"
            autoFocus
            placeholder="Legon Canteen"
            aria-invalid={Boolean(errors.business_name)}
            className={inputClassName}
            {...form.register("business_name")}
          />
          {errors.business_name && <FieldError errors={[errors.business_name]} />}
        </Field>

        <Field data-invalid={Boolean(errors.merchant_code)}>
          <FieldLabel htmlFor="merchant-code">Merchant code (optional)</FieldLabel>
          <Input
            id="merchant-code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="MCH_LEGON_01"
            aria-invalid={Boolean(errors.merchant_code)}
            className={`${inputClassName} font-mono uppercase`}
            {...form.register("merchant_code")}
          />
          {errors.merchant_code ? (
            <FieldError errors={[errors.merchant_code]} />
          ) : (
            <FieldDescription>
              Printed on receipts and used in reports. It can&apos;t be changed later. Leave blank to have one made up.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors.settlement_msisdn)}>
          <FieldLabel htmlFor="settlement-msisdn">Payout MoMo number</FieldLabel>
          <Input
            id="settlement-msisdn"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="024 123 4567"
            aria-invalid={Boolean(errors.settlement_msisdn)}
            className={inputClassName}
            {...phoneField}
            onChange={(event) => {
              formatAsTyped(event.target, formatPhoneInput, /\d/);
              phoneField.onChange(event);
            }}
          />
          {errors.settlement_msisdn ? (
            <FieldError errors={[errors.settlement_msisdn]} />
          ) : (
            <FieldDescription>
              Payouts go here. The owner also signs in to their dashboard with this number, by SMS code.
            </FieldDescription>
          )}
        </Field>
      </div>

      {registerMerchant.error && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(registerMerchant.error, "We couldn't register that merchant. Please try again.")}
        </p>
      )}

            <SheetFooter>
        <Button type="submit" size="lg" disabled={registerMerchant.isPending}>
          {registerMerchant.isPending ? "Registering…" : "Register merchant"}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onDone}>
          Cancel
        </Button>
      </SheetFooter>
    </form>
  );
}
