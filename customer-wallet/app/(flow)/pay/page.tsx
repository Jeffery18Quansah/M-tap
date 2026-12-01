import type { Metadata } from "next";
import { Suspense } from "react";

import FullScreenLoader from "@/components/full-screen-loader";
import AuthGuard from "@/components/auth-guard";

import CheckoutView from "./_components/checkout-view";

export const metadata: Metadata = {
  title: "Pay",
};

// Rendered in the browser only by AuthGuard.
export const instant = false;

export default function PayPage() {
  return (
    // CheckoutView reads ?tx= from the URL, which needs a Suspense boundary in Next.js 16.
    <AuthGuard>
      <Suspense fallback={<FullScreenLoader />}>
        <CheckoutView />
      </Suspense>
    </AuthGuard>
  );
}
