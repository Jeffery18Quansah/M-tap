"use client";

import { CaretRightIcon, IdentificationBadgeIcon, SignOutIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { morePages } from "@/components/app-shell/nav-items";
import { useSession, useSignOut } from "@/hooks";
import { Button } from "@/components/ui/button";
import { humanise } from "@/lib/audit";
import { routes } from "@/routes";

import ThemeSelect from "./theme-select";

export default function AccountDetails() {
  // hooks
  const { data: session } = useSession();
  const signOut = useSignOut();

  // routes or navigation
  const router = useRouter();

  // functions
  const handleSignOut = () => {
    signOut.mutate(undefined, { onSuccess: () => router.replace(routes.login) });
  };

  if (!session) return null;

  return (
    <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
      <div className="flex flex-col gap-6">
        {/* Who is signed in */}
        <section aria-label="Profile" className="flex items-center gap-4 rounded-[1.75rem] bg-accent p-5 sm:p-6">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <IdentificationBadgeIcon size={26} weight="duotone" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-2xl font-extrabold tracking-tight">{session.name}</p>
            <p className="truncate text-sm text-accent-foreground/70">{session.email}</p>
          </div>
        </section>

        {/* On phones the bottom bar only fits four tabs, so the other pages are listed here. */}
        <nav aria-label="More pages" className="lg:hidden">
          <ul className="divide-y rounded-[1.75rem] border bg-card px-5">
            {morePages.map((page) => {
              const IconComponent = page.icon;

              return (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="flex items-center gap-4 py-4 font-medium focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <IconComponent size={22} weight="duotone" className="text-muted-foreground" aria-hidden="true" />
                    <span className="flex-1">{page.label}</span>
                    <CaretRightIcon size={16} className="text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-6">
        <section aria-label="Settings" className="divide-y rounded-[1.75rem] border bg-card px-5 sm:px-6">
          <div className="flex items-center justify-between gap-4 py-5">
            <span>
              <span className="block font-medium">Role</span>
              <span className="block text-sm text-muted-foreground">Decides which actions you can take.</span>
            </span>
            <span className="font-semibold">{humanise(session.role)}</span>
          </div>
          <div className="flex items-center justify-between gap-4 py-5">
            <span>
              <span className="block font-medium">Two-step sign-in</span>
              <span className="block text-sm text-muted-foreground">Required for every staff account.</span>
            </span>
            <span className="font-semibold text-success">On</span>
          </div>
          <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <span>
              <span className="block font-medium">Appearance</span>
              <span className="block text-sm text-muted-foreground">Light, dark, or match your device.</span>
            </span>
            <ThemeSelect />
          </div>
        </section>

        <Button variant="outline" size="lg" className="bg-card sm:self-start sm:px-8" onClick={handleSignOut} disabled={signOut.isPending}>
          <SignOutIcon data-icon="inline-start" />
          {signOut.isPending ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    </div>
  );
}
