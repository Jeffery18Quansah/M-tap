import type { Metadata } from "next";
import { Suspense } from "react";

import FullScreenLoader from "@/components/full-screen-loader";

import ActivationFlow from "./_components/activation-flow";

export const metadata: Metadata = {
  title: "Link a card",
};

// Reads the session in the browser (signed-in customers add a tag; new ones link their first).
export const instant = false;

export default function ActivatePage() {
  return (
    // ActivationFlow reads ?uid= from the URL, which needs a Suspense boundary in Next.js 16.
    <Suspense fallback={<FullScreenLoader />}>
      <ActivationFlow />
    </Suspense>
  );
}
