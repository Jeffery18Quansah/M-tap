import type { Metadata } from "next";
import { Suspense } from "react";

import CardsView from "./_components/cards-view";

export const metadata: Metadata = {
  title: "Cards",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function CardsPage() {
  return (
    <div className="px-5 pt-6 pb-10 sm:px-8 lg:px-10 lg:pt-10">
      {/* CardsView reads ?uid= from the URL, which needs a Suspense boundary in Next.js 16. */}
      <Suspense>
        <CardsView />
      </Suspense>
    </div>
  );
}
