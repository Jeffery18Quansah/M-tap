import type { Metadata } from "next";

import PageContainer from "@/components/page-container";

import OverviewView from "./_components/overview-view";

export const metadata: Metadata = {
  title: "Overview",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function OverviewPage() {
  return (
    <PageContainer>
      <OverviewView />
    </PageContainer>
  );
}
