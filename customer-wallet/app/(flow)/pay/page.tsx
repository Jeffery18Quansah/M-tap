import type { Metadata } from "next";
import { Suspense } from "react";

import FullScreenLoader from "@/components/full-screen-loader";

import CheckoutView from "./_components/checkout-view";

export const metadata: Metadata = {
  title: "Pay",
};

// Rendered in the browser only by AuthGuard; see app/(flow)/layout.tsx.
export const instant = false;

export default function PayPage() {
  return (
    // CheckoutView reads ?tx= from the URL, which needs a Suspense boundary in Next.js 16.
    <Suspense fallback={<FullScreenLoader />}>
      <CheckoutView />
    </Suspense>
  );
}
