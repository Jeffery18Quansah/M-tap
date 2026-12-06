"use client";

import { PlusIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { formatLongDate, greetingFor } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import Logo from "@/components/logo";
import { nameToCall, useProfile } from "@/hooks";
import { routes } from "@/routes";

export default function HomeHeader() {
  // hooks
  const profile = useProfile();

  // variables
  const now = new Date();
  const name = nameToCall(profile.data);
  // Only once the profile has loaded, so the prompt doesn't flash for people who have a name.
  const isMissingName = profile.isSuccess && !name;

  return (
    <header className="flex flex-col gap-6">
      {/* Phone only: brand + add button. Desktop has the brand in the sidebar. */}
      <div className="flex h-12 items-center justify-between lg:hidden">
        <Logo href="/" className="h-8" />
        <Button asChild variant="outline" size="icon-lg" className="rounded-full">
          <Link href={routes.activate} aria-label="Add a card or sticker">
            <PlusIcon size={20} />
          </Link>
        </Button>
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {greetingFor(now)}
            {name && `, ${name}`}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {formatLongDate(now)}
            {isMissingName && (
              <>
                {" · "}
                <Link href={routes.account} className="font-medium text-foreground underline-offset-4 hover:underline">
                  Add your name
                </Link>
              </>
            )}
          </p>
        </div>
        <Button asChild variant="outline" size="lg" className="hidden bg-card lg:inline-flex">
          <Link href={routes.activate}>
            <PlusIcon data-icon="inline-start" />
            Add a card
          </Link>
        </Button>
      </div>
    </header>
  );
}
