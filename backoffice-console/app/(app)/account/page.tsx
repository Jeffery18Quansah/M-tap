import type { Metadata } from "next";

import PageContainer from "@/components/page-container";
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
    <PageContainer>
      <FadeIn>
        <PageHeader title="Account" description="Your staff profile and preferences." />
      </FadeIn>
      <FadeIn delay={0.05}>
        <AccountDetails />
      </FadeIn>
    </PageContainer>
  );
}
