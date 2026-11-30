import type { Metadata } from "next";

import PageContainer from "@/components/page-container";

import MerchantsView from "./_components/merchants-view";

export const metadata: Metadata = {
  title: "Merchants",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function MerchantsPage() {
  return (
    <PageContainer>
      <MerchantsView />
    </PageContainer>
  );
}
