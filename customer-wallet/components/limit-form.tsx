"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { dailyLimitFormSchema, type DailyLimitFormValues } from "@/schemas/spend-limit";
import { cedisTextToPesewas, formatPesewas, pesewasToCedisText } from "@/lib/money";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { useUpdateDailyLimit } from "@/hooks";

interface LimitFormInterface {
  currentLimit: number;
  onDone: () => void;
}

export default function LimitForm({ currentLimit, onDone }: LimitFormInterface) {
  // hooks
  const updateLimit = useUpdateDailyLimit();
  const form = useForm<DailyLimitFormValues>({
    resolver: zodResolver(dailyLimitFormSchema),
    defaultValues: { amount: pesewasToCedisText(currentLimit) },
  });

  // variables
  const fieldError = form.formState.errors.amount;

  // functions
  const handleSubmit = (values: DailyLimitFormValues) => {
    const pesewas = cedisTextToPesewas(values.amount);
    if (pesewas === null) return;

    updateLimit.mutate(
      { daily_limit_pesewas: pesewas },
      {
        onSuccess: (summary) => {
          toast.success(`Daily limit set to ${formatPesewas(summary.daily_limit_pesewas)}`);
          onDone();
        },
      },
    );
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-6" noValidate>
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">Daily spend limit</DialogTitle>
        <DialogDescription>Taps that would go over this amount in a day are declined.</DialogDescription>
      </DialogHeader>

      <Field data-invalid={Boolean(fieldError)}>
        <FieldLabel htmlFor="daily-limit" className="sr-only">
          Daily limit in cedis
        </FieldLabel>
        <div className="flex h-16 items-center gap-2 rounded-2xl border bg-card px-5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive">
          <span className="font-heading text-2xl font-bold text-muted-foreground">GH₵</span>
          <input
            id="daily-limit"
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={Boolean(fieldError)}
            className="w-full bg-transparent font-heading text-3xl font-extrabold tracking-tight tabular-nums outline-none"
            {...form.register("amount")}
          />
        </div>
        <FieldError errors={[fieldError]} />
      </Field>

      {updateLimit.error && (
        <p role="alert" className="text-sm text-destructive">
          {getErrorMessage(updateLimit.error, "We couldn't update your limit.")}
        </p>
      )}

      {/* shadcn reverses footer buttons on phones; keep Save first everywhere. */}
      <DialogFooter className="flex-col gap-2 sm:flex-col">
        <Button type="submit" size="lg" disabled={updateLimit.isPending}>
          {updateLimit.isPending ? "Saving…" : "Save limit"}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onDone}>
          Cancel
        </Button>
      </DialogFooter>
    </form>
  );
}
