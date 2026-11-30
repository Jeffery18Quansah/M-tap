"use client";

import { DeviceMobileIcon, DeviceTabletIcon, type Icon } from "@phosphor-icons/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { pairTerminalFormSchema, type PairTerminalFormValues } from "@/schemas/terminal";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { EXPIRED_DEMO_PAIRING_CODE } from "@/lib/mock-api";
import { normalisePairingCode } from "@/lib/terminal";
import type { TerminalKind } from "@/models/terminal";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { Input } from "@/components/ui/input";
import { usePairTerminal } from "@/hooks";
import { cn } from "@/lib/utils";

const kindOptions: { value: TerminalKind; title: string; description: string; icon: Icon }[] = [
  { value: "POD", title: "Counter pod", description: "The M-Tap device on your counter", icon: DeviceTabletIcon },
  { value: "SOFTPOS", title: "SoftPOS phone", description: "An Android phone running M-Tap", icon: DeviceMobileIcon },
];

interface PairTerminalFormInterface {
  onDone: () => void;
}

export default function PairTerminalForm({ onDone }: PairTerminalFormInterface) {
  // hooks
  const pairTerminal = usePairTerminal();
  const form = useForm<PairTerminalFormValues>({
    resolver: zodResolver(pairTerminalFormSchema),
    defaultValues: { kind: "POD", pairing_code: "" },
  });

  // variables
  const codeError = form.formState.errors.pairing_code;

  // functions
  const handleSubmit = (values: PairTerminalFormValues) => {
    pairTerminal.mutate(
      { kind: values.kind, pairing_code: normalisePairingCode(values.pairing_code) },
      {
        onSuccess: (terminal) => {
          toast.success(`${terminal.terminal_identifier} is paired and ready to take payments`);
          onDone();
        },
      },
    );
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6" noValidate>
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">Pair a terminal</DialogTitle>
        <DialogDescription>
          Start pairing on the device, then type the 6-character code it shows on screen.
        </DialogDescription>
      </DialogHeader>

      {/* Which kind of device, as two large radio options. */}
      <Controller
        control={form.control}
        name="kind"
        render={({ field }) => (
          <div role="radiogroup" aria-label="Device type" className="grid grid-cols-2 gap-3">
            {kindOptions.map((option) => {
              const isSelected = field.value === option.value;
              const IconComponent = option.icon;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => field.onChange(option.value)}
                  className={cn(
                    "flex flex-col items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    isSelected ? "border-foreground bg-accent/50" : "border-border hover:border-foreground/30",
                  )}
                >
                  <IconComponent size={26} weight="duotone" aria-hidden="true" />
                  <span>
                    <span className="block font-heading font-bold">{option.title}</span>
                    <span className="block text-xs text-muted-foreground">{option.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      />

      <Field data-invalid={Boolean(codeError)}>
        <FieldLabel htmlFor="pairing-code">Pairing code</FieldLabel>
        <Input
          id="pairing-code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="A7K2Q9"
          aria-invalid={Boolean(codeError)}
          className="h-13 rounded-2xl bg-card px-5 font-mono text-lg tracking-[0.3em] uppercase"
          {...form.register("pairing_code")}
        />
        {codeError ? (
          <FieldError errors={[codeError]} />
        ) : (
          <FieldDescription>
            Demo mode: any 6 letters or numbers work. {EXPIRED_DEMO_PAIRING_CODE} acts like an expired code.
          </FieldDescription>
        )}
      </Field>

      {pairTerminal.error && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(pairTerminal.error, "We couldn't pair that device. Please try again.")}
        </p>
      )}

      {/* shadcn reverses footer buttons on phones; keep the main action first everywhere. */}
      <DialogFooter className="flex-col gap-2 sm:flex-col">
        <Button type="submit" size="lg" disabled={pairTerminal.isPending}>
          {pairTerminal.isPending ? "Pairing…" : "Pair terminal"}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onDone}>
          Cancel
        </Button>
      </DialogFooter>
    </form>
  );
}
