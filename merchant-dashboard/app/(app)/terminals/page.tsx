import type { Metadata } from "next";

import TerminalsView from "./_components/terminals-view";

export const metadata: Metadata = {
  title: "Terminals",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function TerminalsPage() {
  return (
    <div className="px-5 pt-6 pb-10 sm:px-8 lg:px-10 lg:pt-10">
      <TerminalsView />
    </div>
  );
}
