import type { Metadata } from "next";

import ReportsView from "./_components/reports-view";

export const metadata: Metadata = {
  title: "Reports",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function ReportsPage() {
  return (
    <div className="px-5 pt-6 pb-10 sm:px-8 lg:px-10 lg:pt-10">
      <ReportsView />
    </div>
  );
}
