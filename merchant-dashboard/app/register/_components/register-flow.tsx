"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import Link from "next/link";

import { registerFormSchema, type RegisterFormInput, type RegisterFormValues } from "@/schemas/register";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import FullScreenLoader from "@/components/full-screen-loader";
import { useRegisterMerchant, useSession } from "@/hooks";
import { businessCategories } from "@/lib/business";
import StepHeading from "@/components/step-heading";
import FlowShell from "@/components/flow-shell";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { Input } from "@/components/ui/input";
import { toGhanaE164 } from "@/lib/phone";
import { siteUrl } from "@/lib/site";
import Logo from "@/components/logo";
import { routes } from "@/routes";

const inputClass = "h-13 rounded-2xl bg-card px-5 text-base";

export default function RegisterFlow() {
  // hooks
  const { data: session, isPending: isSessionPending } = useSession();
  const register = useRegisterMerchant();
  const form = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      business_name: "",
      business_category: "",
      full_name: "",
      phone: "",
      email: "",
      ghana_card_number: "",
      tin_number: "",
      accepts_terms: false,
    },
  });

  // routes or navigation
  const router = useRouter();

  // variables
  const { errors } = form.formState;

  // effect
  // Signed in (already, or just now): the dashboard takes new owners to Payout setup first.
  useEffect(() => {
    if (session) router.replace(routes.live);
  }, [session, router]);

  // functions
  const handleSubmit = (values: RegisterFormValues) => {
    const phone_number = toGhanaE164(values.phone);
    if (!phone_number) return;

    register.mutate({
      business_name: values.business_name,
      business_category: values.business_category,
      full_name: values.full_name,
      email: values.email,
      phone_number,
      ghana_card_number: values.ghana_card_number,
      tin_number: values.tin_number,
    });
  };

  if (isSessionPending || session) {
    return <FullScreenLoader />;
  }

  return (
    <FlowShell
      illustration="/illustrations/merchant/pod.svg"
      logoHref={siteUrl}
      title={
        <>
          Take taps at your <span className="text-primary">counter.</span>
        </>
      }
      description="Register your shop, set up where you get paid, and we'll check your details before your first payment."
    >
      <Logo href={siteUrl} className="h-9 lg:hidden" />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-7" noValidate>
          <StepHeading
            title="Register your shop"
            description="It takes about two minutes. No setup fee: see our pricing on the M-Tap website."
          />

          <fieldset className="flex flex-col gap-5">
            <legend className="mb-4 text-sm font-semibold tracking-wide text-muted-foreground uppercase">Your business</legend>

            <Field data-invalid={Boolean(errors.business_name)}>
              <FieldLabel htmlFor="business-name">Business name</FieldLabel>
              <Input
                id="business-name"
                autoComplete="organization"
                placeholder="Ama's Provisions"
                aria-invalid={Boolean(errors.business_name)}
                className={inputClass}
                {...form.register("business_name")}
              />
              <FieldError errors={[errors.business_name]} />
            </Field>

            <Field data-invalid={Boolean(errors.business_category)}>
              <FieldLabel htmlFor="business-category">Type of business</FieldLabel>
              <select
                id="business-category"
                aria-invalid={Boolean(errors.business_category)}
                className={`${inputClass} w-full border outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive`}
                {...form.register("business_category")}
              >
                <option value="" disabled>
                  Choose one
                </option>
                {businessCategories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              <FieldError errors={[errors.business_category]} />
            </Field>

            <Field data-invalid={Boolean(errors.tin_number)}>
              <FieldLabel htmlFor="tin">
                TIN <span className="font-normal text-muted-foreground">(if you have one)</span>
              </FieldLabel>
              <Input
                id="tin"
                autoComplete="off"
                placeholder="P0012345678"
                aria-invalid={Boolean(errors.tin_number)}
                className={`${inputClass} font-mono uppercase`}
                {...form.register("tin_number")}
              />
              <FieldError errors={[errors.tin_number]} />
            </Field>
          </fieldset>

          <fieldset className="flex flex-col gap-5">
            <legend className="mb-4 text-sm font-semibold tracking-wide text-muted-foreground uppercase">About you</legend>

            <Field data-invalid={Boolean(errors.full_name)}>
              <FieldLabel htmlFor="full-name">Your full name</FieldLabel>
              <Input
                id="full-name"
                autoComplete="name"
                placeholder="As it is on your Ghana Card"
                aria-invalid={Boolean(errors.full_name)}
                className={inputClass}
                {...form.register("full_name")}
              />
              <FieldError errors={[errors.full_name]} />
            </Field>

            <Field data-invalid={Boolean(errors.ghana_card_number)}>
              <FieldLabel htmlFor="ghana-card">Ghana Card number</FieldLabel>
              <Input
                id="ghana-card"
                autoComplete="off"
                placeholder="GHA-123456789-0"
                aria-invalid={Boolean(errors.ghana_card_number)}
                className={`${inputClass} font-mono uppercase`}
                {...form.register("ghana_card_number")}
              />
              {errors.ghana_card_number ? (
                <FieldError errors={[errors.ghana_card_number]} />
              ) : (
                <FieldDescription>We check it matches your name before your shop can take payments.</FieldDescription>
              )}
            </Field>

            <Field data-invalid={Boolean(errors.phone)}>
              <FieldLabel htmlFor="phone">Phone number</FieldLabel>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="024 123 4567"
                aria-invalid={Boolean(errors.phone)}
                className={inputClass}
                {...form.register("phone")}
              />
              {errors.phone ? (
                <FieldError errors={[errors.phone]} />
              ) : (
                <FieldDescription>You&apos;ll sign in with a code we text to this number.</FieldDescription>
              )}
            </Field>

            <Field data-invalid={Boolean(errors.email)}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={inputClass}
                {...form.register("email")}
              />
              <FieldError errors={[errors.email]} />
            </Field>
          </fieldset>

          <Field data-invalid={Boolean(errors.accepts_terms)}>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-5 shrink-0 accent-primary"
                aria-invalid={Boolean(errors.accepts_terms)}
                {...form.register("accepts_terms")}
              />
              <span>
                I accept the M-Tap{" "}
                <a href={`${siteUrl}/terms`} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
                  terms of use
                </a>
                ,{" "}
                <a href={`${siteUrl}/pricing`} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
                  pricing
                </a>{" "}
                and{" "}
                <a href={`${siteUrl}/privacy`} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
                  privacy policy
                </a>
                .
              </span>
            </label>
            <FieldError errors={[errors.accepts_terms]} />
          </Field>

          {register.error && (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(register.error, "We couldn't register your shop. Please check your details and try again.")}
            </p>
          )}

          <Button type="submit" size="lg" disabled={register.isPending}>
            {register.isPending ? "Registering…" : "Register and continue"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already registered?{" "}
            <Link href={routes.login} className="font-semibold text-foreground underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </FlowShell>
  );
}
