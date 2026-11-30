"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { signInFormSchema, type SignInFormValues } from "@/schemas/auth";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CredentialsStepInterface {
  isSubmitting: boolean;
  errorMessage?: string;
  onSubmit: (values: SignInFormValues) => void;
}

export default function CredentialsStep({ isSubmitting, errorMessage, onSubmit }: CredentialsStepInterface) {
  // hooks
  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: "", password: "" },
  });

  // variables
  const { errors } = form.formState;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <StepHeading title="Sign in" description="Use your Boron Labs work account." />

      <Field data-invalid={Boolean(errors.email)}>
        <FieldLabel htmlFor="email">Work email</FieldLabel>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          placeholder="you@boronlabs.io"
          autoFocus
          aria-invalid={Boolean(errors.email)}
          className="h-13 rounded-2xl bg-card px-5 text-base"
          {...form.register("email")}
        />
        <FieldError errors={[errors.email]} />
      </Field>

      <Field data-invalid={Boolean(errors.password)}>
        <FieldLabel htmlFor="password">Password</FieldLabel>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          className="h-13 rounded-2xl bg-card px-5 text-base"
          {...form.register("password")}
        />
        <FieldError errors={[errors.password]} />
      </Field>

      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Checking…" : "Continue"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">Demo mode: any email and a password of 8+ characters.</p>
    </form>
  );
}
