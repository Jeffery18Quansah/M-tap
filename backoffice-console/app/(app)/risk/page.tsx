import type { Metadata } from "next";

import PageContainer from "@/components/page-container";

import RiskView from "./_components/risk-view";

export const metadata: Metadata = {
  title: "Risk",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function RiskPage() {
  return (
    <PageContainer>
      <RiskView />
    </PageContainer>
  );
}
