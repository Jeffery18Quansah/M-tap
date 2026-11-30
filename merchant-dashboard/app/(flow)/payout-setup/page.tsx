import type { Metadata } from "next";
import { Suspense } from "react";

import FullScreenLoader from "@/components/full-screen-loader";

import PayoutSetupFlow from "./_components/payout-setup-flow";

export const metadata: Metadata = {
  title: "Set up payouts",
};

// Rendered in the browser only by AuthGuard; see app/(flow)/layout.tsx.
export const instant = false;

export default function PayoutSetupPage() {
  return (
    // The flow reads ?change=1 from the URL, which needs a Suspense boundary in Next.js 16.
    <Suspense fallback={<FullScreenLoader />}>
      <PayoutSetupFlow />
    </Suspense>
  );
}
