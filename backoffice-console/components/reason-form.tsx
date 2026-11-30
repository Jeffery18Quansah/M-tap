"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { reasonFormSchema, type ReasonFormValues } from "@/schemas/operations";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ReasonFormInterface {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive?: boolean;
  isPending: boolean;
  errorMessage?: string;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}

export default function ReasonForm({
  title,
  description,
  confirmLabel,
  isDestructive = false,
  isPending,
  errorMessage,
  onConfirm,
  onCancel,
}: ReasonFormInterface) {
  // hooks
  const form = useForm<ReasonFormValues>({ resolver: zodResolver(reasonFormSchema), defaultValues: { reason: "" } });

  // variables
  const reasonError = form.formState.errors.reason;

  return (
    <form onSubmit={form.handleSubmit((values) => onConfirm(values.reason))} className="flex flex-col gap-6" noValidate>
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <Field data-invalid={Boolean(reasonError)}>
        <FieldLabel htmlFor="reason">Reason</FieldLabel>
        <textarea
          id="reason"
          rows={4}
          autoFocus
          aria-invalid={Boolean(reasonError)}
          placeholder="What happened and how you checked it"
          className="w-full rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          {...form.register("reason")}
        />
        {reasonError ? (
          <FieldError errors={[reasonError]} />
        ) : (
          <FieldDescription>Saved to the audit log with your name and the time.</FieldDescription>
        )}
      </Field>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {/* shadcn reverses footer buttons on phones; keep the main action first everywhere. */}
      <DialogFooter className="flex-col gap-2 sm:flex-col">
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className={cn(isDestructive && "bg-destructive text-white hover:bg-destructive/90")}
        >
          {isPending ? "Saving…" : confirmLabel}
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
      </DialogFooter>
    </form>
  );
}
