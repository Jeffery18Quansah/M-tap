"use client";

import { CaretRightIcon, DeviceMobileIcon, SignOutIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useSession, useSignOut, useSpendSummary } from "@/hooks";
import LimitDialog from "@/components/limit-dialog";
import { Button } from "@/components/ui/button";
import { formatLocalPhone } from "@/lib/phone";
import { formatPesewas } from "@/lib/money";
import { routes } from "@/routes";

import ThemeSelect from "./theme-select";

export default function AccountDetails() {
  // state
  const [isEditingLimit, setIsEditingLimit] = useState(false);

  // hooks
  const { data: session } = useSession();
  const spend = useSpendSummary();
  const signOut = useSignOut();

  // routes or navigation
  const router = useRouter();

  // functions
  const handleSignOut = () => {
    signOut.mutate(undefined, { onSuccess: () => router.replace(routes.login) });
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {/* Who is signed in */}
      <section className="flex items-center gap-4 rounded-[1.75rem] bg-accent p-5 sm:p-6">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <DeviceMobileIcon size={26} weight="duotone" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm text-accent-foreground/70">Mobile money number</p>
          <p className="font-heading text-2xl font-extrabold tracking-tight tabular-nums">
            {session ? formatLocalPhone(session.phone_number) : ""}
          </p>
        </div>
      </section>

      {/* Settings */}
      <section aria-label="Settings" className="divide-y overflow-hidden rounded-[1.75rem] border bg-card px-5 sm:px-6">
        {/* The wrapper carries the divider, so the wider hover area doesn't stretch the line. */}
        <div>
          <button
            type="button"
            onClick={() => setIsEditingLimit(true)}
            disabled={!spend.data}
            className="-mx-5 flex w-[calc(100%+2.5rem)] items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none sm:-mx-6 sm:w-[calc(100%+3rem)] sm:px-6"
          >
            <span>
              <span className="block font-medium">Daily limit</span>
              <span className="block text-sm text-muted-foreground">Taps over this in a day are declined.</span>
            </span>
            <span className="flex shrink-0 items-center gap-2 font-semibold tabular-nums">
              {spend.data ? (
                formatPesewas(spend.data.daily_limit_pesewas)
              ) : (
                <span className="inline-block h-4 w-20 animate-pulse rounded-md bg-muted" />
              )}
              <CaretRightIcon size={16} className="text-muted-foreground" aria-hidden="true" />
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <span>
            <span className="block font-medium">Appearance</span>
            <span className="block text-sm text-muted-foreground">Light, dark, or match your device.</span>
          </span>
          <ThemeSelect />
        </div>
      </section>

      {spend.isError && (
        <p role="alert" className="text-sm text-destructive">
          We couldn&apos;t load your daily limit.{" "}
          <button type="button" onClick={() => spend.refetch()} className="font-medium underline underline-offset-4">
            Try again
          </button>
        </p>
      )}

      <Button variant="outline" size="lg" className="bg-card sm:self-start sm:px-8" onClick={handleSignOut} disabled={signOut.isPending}>
        <SignOutIcon data-icon="inline-start" />
        {signOut.isPending ? "Signing out…" : "Sign out"}
      </Button>

      {spend.data && (
        <LimitDialog open={isEditingLimit} onOpenChange={setIsEditingLimit} currentLimit={spend.data.daily_limit_pesewas} />
      )}
    </div>
  );
}
