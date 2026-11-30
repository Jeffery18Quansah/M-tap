import type { Metadata } from "next";

import PageContainer from "@/components/page-container";

import TerminalsView from "./_components/terminals-view";

export const metadata: Metadata = {
  title: "Terminals",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function TerminalsPage() {
  return (
    <PageContainer>
      <TerminalsView />
    </PageContainer>
  );
}
