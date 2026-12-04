"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { provisionTerminalFormSchema, type ProvisionTerminalFormValues } from "@/schemas/operations";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useMerchants, useProvisionTerminal } from "@/hooks";
import type { TerminalSecretModel } from "@/models/terminal";
import NativeSelect from "@/components/native-select";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { Input } from "@/components/ui/input";

interface ProvisionTerminalFormInterface {
  onProvisioned: (secret: TerminalSecretModel) => void;
  onCancel: () => void;
}

const inputClassName = "h-12 rounded-2xl bg-card px-4 font-mono uppercase";

export default function ProvisionTerminalForm({ onProvisioned, onCancel }: ProvisionTerminalFormInterface) {
  // hooks
  const { data: merchants, isPending: isLoadingMerchants } = useMerchants();
  const provisionTerminal = useProvisionTerminal();
  const form = useForm<ProvisionTerminalFormValues>({
    resolver: zodResolver(provisionTerminalFormSchema),
    defaultValues: { merchant_id: "", terminal_identifier: "", hardware_mac: "" },
  });

  // variables
  const { errors } = form.formState;
  // Only approved merchants can have terminals.
  const activeMerchants = merchants?.filter((merchant) => merchant.status === "ACTIVE") ?? [];

  // functions
  const handleSubmit = (values: ProvisionTerminalFormValues) => {
    provisionTerminal.mutate(values, { onSuccess: onProvisioned });
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6" noValidate>
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">Provision a terminal</DialogTitle>
        <DialogDescription>
          Binds a pod to a merchant and creates its signing key. You&apos;ll see the key once, on the next screen.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-5">
        <Field data-invalid={Boolean(errors.merchant_id)}>
          <FieldLabel htmlFor="merchant">Merchant</FieldLabel>
          <NativeSelect
            id="merchant"
            disabled={isLoadingMerchants}
            aria-invalid={Boolean(errors.merchant_id)}
            className="h-12"
            {...form.register("merchant_id")}
          >
            <option value="">{isLoadingMerchants ? "Loading merchants…" : "Choose a merchant"}</option>
            {activeMerchants.map((merchant) => (
              <option key={merchant.id} value={merchant.id}>
                {merchant.business_name} ({merchant.merchant_code})
              </option>
            ))}
          </NativeSelect>
          {errors.merchant_id ? (
            <FieldError errors={[errors.merchant_id]} />
          ) : (
            <FieldDescription>Only merchants with approved KYC are listed.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={Boolean(errors.terminal_identifier)}>
          <FieldLabel htmlFor="terminal-identifier">Terminal identifier</FieldLabel>
          <Input
            id="terminal-identifier"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="POD_014"
            aria-invalid={Boolean(errors.terminal_identifier)}
            className={inputClassName}
            {...form.register("terminal_identifier")}
          />
          {errors.terminal_identifier && <FieldError errors={[errors.terminal_identifier]} />}
        </Field>

        <Field data-invalid={Boolean(errors.hardware_mac)}>
          <FieldLabel htmlFor="hardware-mac">Hardware MAC address</FieldLabel>
          <Input
            id="hardware-mac"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="24:6F:28:A1:3C:10"
            aria-invalid={Boolean(errors.hardware_mac)}
            className={inputClassName}
            {...form.register("hardware_mac")}
          />
          {errors.hardware_mac ? (
            <FieldError errors={[errors.hardware_mac]} />
          ) : (
            <FieldDescription>Printed on the ESP32 board label. Leave blank for a SoftPOS phone.</FieldDescription>
          )}
        </Field>
      </div>

      {provisionTerminal.error && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(provisionTerminal.error, "We couldn't provision that terminal. Please try again.")}
        </p>
      )}

      {/* shadcn reverses footer buttons on phones; keep the main action first everywhere. */}
      <DialogFooter className="flex-col gap-2 sm:flex-col">
        <Button type="submit" size="lg" disabled={provisionTerminal.isPending}>
          {provisionTerminal.isPending ? "Provisioning…" : "Provision terminal"}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onCancel}>
          Cancel
        </Button>
      </DialogFooter>
    </form>
  );
}
