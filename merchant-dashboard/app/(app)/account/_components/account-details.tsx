"use client";

import { SignOutIcon, StorefrontIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";

import { useSession, useSignOut } from "@/hooks";
import ProfileHeader from "@/components/profile-header";
import { Button } from "@/components/ui/button";
import { formatLocalPhone } from "@/lib/phone";
import { routes } from "@/routes";

import PayoutCard from "./payout-card";
import ThemeSelect from "./theme-select";

export default function AccountDetails() {
  // hooks
  const { data: session } = useSession();
  const signOut = useSignOut();

  // routes or navigation
  const router = useRouter();

  // functions
  const handleSignOut = () => {
    signOut.mutate(undefined, { onSettled: () => router.replace(routes.login) });
  };

  if (!session) return null;

  return (
    <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
      <div className="flex flex-col gap-6">
        {/* The business this dashboard belongs to */}
        <ProfileHeader
          label="Business"
          avatar={<StorefrontIcon size={30} weight="duotone" aria-hidden="true" />}
          title={session.business_name}
          subtitle={`Merchant code ${session.merchant_code}`}
        />

        <section aria-label="Settings" className="divide-y rounded-[1.75rem] border bg-card px-5 sm:px-6">
          <div className="flex items-center justify-between gap-4 py-5">
            <span>
              <span className="block font-medium">Sign-in number</span>
              <span className="block text-sm text-muted-foreground">You get your sign-in codes here.</span>
            </span>
            <span className="font-semibold tabular-nums">{formatLocalPhone(session.phone_number)}</span>
          </div>
          <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <span>
              <span className="block font-medium">Appearance</span>
              <span className="block text-sm text-muted-foreground">Light, dark, or match your device.</span>
            </span>
            <ThemeSelect />
          </div>
        </section>
      </div>

      <div className="flex flex-col gap-6">
        <PayoutCard account={session.payout_account} />

        <Button variant="outline" size="lg" className="bg-card sm:self-start sm:px-8" onClick={handleSignOut} disabled={signOut.isPending}>
          <SignOutIcon data-icon="inline-start" />
          {signOut.isPending ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    </div>
  );
}
