"use client";

import { CaretRightIcon, EnvelopeSimpleIcon, PencilSimpleIcon, SignOutIcon, UserIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useProfile, useSession, useSignOut, useSpendSummary } from "@/hooks";
import ProfileDialog from "@/components/profile-dialog";
import LimitDialog from "@/components/limit-dialog";
import ProfileHeader from "@/components/profile-header";
import { Button } from "@/components/ui/button";
import { formatLocalPhone } from "@/lib/phone";
import { formatPesewas } from "@/lib/money";
import { supportEmail, supportMailto } from "@/lib/support";
import { routes } from "@/routes";

import ThemeSelect from "./theme-select";

export default function AccountDetails() {
  // state
  const [isEditingLimit, setIsEditingLimit] = useState(false);
  const [isEditingInfo, setIsEditingInfo] = useState(false);

  // hooks
  const { data: session } = useSession();
  const spend = useSpendSummary();
  const profile = useProfile();
  const signOut = useSignOut();

  // routes or navigation
  const router = useRouter();

  // variables
  const fullName = profile.data?.full_name ?? "";
  const initials = fullName
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  // functions
  const handleSignOut = () => {
    signOut.mutate(undefined, { onSuccess: () => router.replace(routes.login) });
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {/* Who is signed in */}
      <ProfileHeader
        label="Profile"
        avatar={initials || <UserIcon size={30} weight="duotone" aria-hidden="true" />}
        title={profile.isPending ? <span className="block h-7 w-40 animate-pulse rounded-md bg-muted" /> : fullName || "Add your name"}
        subtitle={session ? <span className="tabular-nums">{formatLocalPhone(session.phone_number)}</span> : undefined}
        action={
          <Button variant="outline" className="rounded-full" onClick={() => setIsEditingInfo(true)} disabled={!profile.data}>
            <PencilSimpleIcon data-icon="inline-start" />
            Edit info
          </Button>
        }
      />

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

        <div>
          <a
            href={supportMailto(session?.phone_number)}
            className="-mx-5 flex w-[calc(100%+2.5rem)] items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none sm:-mx-6 sm:w-[calc(100%+3rem)] sm:px-6"
          >
            <span className="min-w-0">
              <span className="block font-medium">Get help</span>
              <span className="block text-sm [overflow-wrap:anywhere] text-muted-foreground">Email {supportEmail}</span>
            </span>
            <EnvelopeSimpleIcon size={20} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          </a>
        </div>
      </section>

      {profile.isError && (
        <p role="alert" className="text-sm text-destructive">
          We couldn&apos;t load your details.{" "}
          <button type="button" onClick={() => profile.refetch()} className="font-medium underline underline-offset-4">
            Try again
          </button>
        </p>
      )}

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

      {profile.data && <ProfileDialog open={isEditingInfo} onOpenChange={setIsEditingInfo} profile={profile.data} />}

      {spend.data && (
        <LimitDialog open={isEditingLimit} onOpenChange={setIsEditingLimit} currentLimit={spend.data.daily_limit_pesewas} />
      )}
    </div>
  );
}
