"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { pairTerminalFormSchema, type PairTerminalFormValues } from "@/schemas/terminal";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { normalisePairingCode } from "@/lib/terminal";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { Input } from "@/components/ui/input";
import { usePairTerminal } from "@/hooks";

interface PairTerminalFormInterface {
  onDone: () => void;
}

export default function PairTerminalForm({ onDone }: PairTerminalFormInterface) {
  // hooks
  const pairTerminal = usePairTerminal();
  const form = useForm<PairTerminalFormValues>({
    resolver: zodResolver(pairTerminalFormSchema),
    defaultValues: { pairing_code: "" },
  });

  // variables
  const codeError = form.formState.errors.pairing_code;

  // functions
  const handleSubmit = (values: PairTerminalFormValues) => {
    pairTerminal.mutate(
      { pairing_code: normalisePairingCode(values.pairing_code) },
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
        <DialogTitle className="text-xl font-bold">Pair a counter pod</DialogTitle>
        <DialogDescription>
          Type the pairing code shown on the pod or printed on its setup card.
        </DialogDescription>
      </DialogHeader>

      <Field data-invalid={Boolean(codeError)}>
        <FieldLabel htmlFor="pairing-code">Pairing code</FieldLabel>
        <Input
          id="pairing-code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="PAIR-9021"
          aria-invalid={Boolean(codeError)}
          className="h-13 rounded-2xl bg-card px-5 font-mono text-lg tracking-[0.3em] uppercase"
          {...form.register("pairing_code")}
        />
        {codeError ? (
          <FieldError errors={[codeError]} />
        ) : (
          <FieldDescription>Spaces and dashes don&apos;t matter.</FieldDescription>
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
