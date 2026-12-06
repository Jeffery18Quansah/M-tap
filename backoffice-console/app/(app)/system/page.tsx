import type { Metadata } from "next";

import PageContainer from "@/components/page-container";

import SystemView from "./_components/system-view";

export const metadata: Metadata = {
  title: "System",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function SystemPage() {
  return (
    <PageContainer>
      <SystemView />
    </PageContainer>
  );
}
