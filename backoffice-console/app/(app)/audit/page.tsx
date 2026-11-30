import type { Metadata } from "next";
import { Suspense } from "react";

import PageContainer from "@/components/page-container";
import { Skeleton } from "@/components/ui/skeleton";

import AuditView from "./_components/audit-view";

export const metadata: Metadata = {
  title: "Audit logs",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function AuditPage() {
  return (
    <PageContainer>
      {/* AuditView reads ?entity_id= from the URL, which needs a Suspense boundary. */}
      <Suspense fallback={<Skeleton className="h-96 rounded-[1.75rem]" />}>
        <AuditView />
      </Suspense>
    </PageContainer>
  );
}
