import type { Metadata } from "next";
import { Suspense } from "react";

import FullScreenLoader from "@/components/full-screen-loader";

import LoginFlow from "./_components/login-flow";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    // LoginFlow reads ?next= from the URL, which needs a Suspense boundary in Next.js 16.
    <Suspense fallback={<FullScreenLoader />}>
      <LoginFlow />
    </Suspense>
  );
}
