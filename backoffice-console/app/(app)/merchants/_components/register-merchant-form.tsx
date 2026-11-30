"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { registerMerchantFormSchema, type RegisterMerchantFormValues } from "@/schemas/operations";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { Input } from "@/components/ui/input";
import { useRegisterMerchant } from "@/hooks";
import { toGhanaE164 } from "@/lib/phone";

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
        merchant_code: values.merchant_code,
        // The schema already checked this converts.
        settlement_msisdn: toGhanaE164(values.settlement_msisdn) ?? "",
      },
      {
        onSuccess: (merchant) => {
          toast.success(`${merchant.business_name} registered. KYC review is next.`);
          onDone();
        },
      },
    );
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6" noValidate>
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">Register a merchant</DialogTitle>
        <DialogDescription>
          They start as &ldquo;Awaiting KYC&rdquo; and can&apos;t take payments until you approve them.
        </DialogDescription>
      </DialogHeader>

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
          <FieldLabel htmlFor="merchant-code">Merchant code</FieldLabel>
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
            <FieldDescription>Printed on receipts and used in reports. It can&apos;t be changed later.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors.settlement_msisdn)}>
          <FieldLabel htmlFor="settlement-msisdn">Settlement MoMo number</FieldLabel>
          <Input
            id="settlement-msisdn"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="024 123 4567"
            aria-invalid={Boolean(errors.settlement_msisdn)}
            className={inputClassName}
            {...form.register("settlement_msisdn")}
          />
          {errors.settlement_msisdn ? (
            <FieldError errors={[errors.settlement_msisdn]} />
          ) : (
            <FieldDescription>The merchant also signs in to their dashboard with this number.</FieldDescription>
          )}
        </Field>
      </div>

      {registerMerchant.error && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(registerMerchant.error, "We couldn't register that merchant. Please try again.")}
        </p>
      )}

      {/* shadcn reverses footer buttons on phones; keep the main action first everywhere. */}
      <DialogFooter className="flex-col gap-2 sm:flex-col">
        <Button type="submit" size="lg" disabled={registerMerchant.isPending}>
          {registerMerchant.isPending ? "Registering…" : "Register merchant"}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onDone}>
          Cancel
        </Button>
      </DialogFooter>
    </form>
  );
}
