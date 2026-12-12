"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/responsive-sheet";
import { pairTerminalFormSchema, type PairTerminalFormValues } from "@/schemas/terminal";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { formatPairingCodeInput, normalisePairingCode } from "@/lib/terminal";
import { formatAsTyped } from "@/lib/format-as-typed";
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
  const codeField = form.register("pairing_code");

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
      <SheetHeader>
        <SheetTitle className="text-xl font-bold">Pair a counter pod</SheetTitle>
        <SheetDescription>
          Type the pairing code shown on the pod or printed on its setup card.
        </SheetDescription>
      </SheetHeader>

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
          {...codeField}
          onChange={(event) => {
            formatAsTyped(event.target, formatPairingCodeInput, /[0-9a-z]/i);
            codeField.onChange(event);
          }}
        />
        {codeError ? (
          <FieldError errors={[codeError]} />
        ) : (
          <FieldDescription>Letters and numbers only. We add the dashes for you.</FieldDescription>
        )}
      </Field>

      {pairTerminal.error && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(pairTerminal.error, "We couldn't pair that device. Please try again.")}
        </p>
      )}

            <SheetFooter>
        <Button type="submit" size="lg" disabled={pairTerminal.isPending}>
          {pairTerminal.isPending ? "Pairing…" : "Pair terminal"}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onDone}>
          Cancel
        </Button>
      </SheetFooter>
    </form>
  );
}
