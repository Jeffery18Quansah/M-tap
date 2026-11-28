import type { Metadata } from "next";
import { Suspense } from "react";

import FullScreenLoader from "@/components/full-screen-loader";

import ActivationFlow from "./_components/activation-flow";

export const metadata: Metadata = {
  title: "Add a card",
};

// Rendered in the browser only by AuthGuard; see app/(flow)/layout.tsx.
export const instant = false;

export default function ActivatePage() {
  return (
    // ActivationFlow reads ?uid= from the URL, which needs a Suspense boundary in Next.js 16.
    <Suspense fallback={<FullScreenLoader />}>
      <ActivationFlow />
    </Suspense>
  );
}
