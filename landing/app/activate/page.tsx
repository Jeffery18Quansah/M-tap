import type { Metadata } from "next";
import { Suspense } from "react";

import ActivateFlow from "./_components/activate-flow";
import Loading from "./loading";

export const metadata: Metadata = {
  title: "Link your card — M-Tap",
  description: "Link your M-Tap card or sticker to your mobile money number with a one-off GH₵ 1.00 linking fee.",
};

export default function ActivatePage() {
  return (
    // ActivateFlow reads ?uid= from the URL, which needs a Suspense boundary.
    <Suspense fallback={<Loading />}>
      <ActivateFlow />
    </Suspense>
  );
}
