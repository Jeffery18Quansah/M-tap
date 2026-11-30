import type { Metadata } from "next";

import PageHeader from "@/components/page-header";
import FadeIn from "@/components/fade-in";

import AccountDetails from "./_components/account-details";

export const metadata: Metadata = {
  title: "Account",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function AccountPage() {
  return (
    <div className="flex flex-col gap-8 px-5 pt-6 pb-10 sm:px-8 lg:px-10 lg:pt-10">
      <FadeIn>
        <PageHeader title="Account" description="Your business, payouts and preferences." />
      </FadeIn>
      <FadeIn delay={0.05}>
        <AccountDetails />
      </FadeIn>
    </div>
  );
}
