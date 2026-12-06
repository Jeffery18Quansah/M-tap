import type { Metadata } from "next";

import PageContainer from "@/components/page-container";
import PageHeader from "@/components/page-header";
import FadeIn from "@/components/fade-in";

import InventoryTiles from "./_components/inventory-tiles";
import BatchesTable from "./_components/batches-table";
import BatchUpload from "./_components/batch-upload";
import TagLookup from "./_components/tag-lookup";
import AddCards from "./_components/add-cards";
import TokensTable from "./_components/tokens-table";

export const metadata: Metadata = {
  title: "Tokens",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function TokensPage() {
  return (
    <PageContainer>
      <FadeIn>
        <PageHeader title="Tokens" description="Every card and sticker we make, who has it, and its status. Add new ones, and revoke any that are lost or damaged." />
      </FadeIn>
      <FadeIn delay={0.03}>
        <InventoryTiles />
      </FadeIn>
      <FadeIn delay={0.05}>
        <TokensTable />
      </FadeIn>
      <FadeIn delay={0.06} className="grid gap-6 xl:grid-cols-2 xl:items-start">
        <div className="flex flex-col gap-6">
          <AddCards />
          <TagLookup />
        </div>
        <BatchUpload />
      </FadeIn>
      <FadeIn delay={0.09}>
        <BatchesTable />
      </FadeIn>
    </PageContainer>
  );
}
