import type { Metadata } from "next";

import PageHeader from "@/components/page-header";
import FadeIn from "@/components/fade-in";

import ActivityList from "./_components/activity-list";

export const metadata: Metadata = {
  title: "Activity",
};

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function ActivityPage() {
  return (
    <div className="flex flex-col gap-8 px-5 pt-6 pb-10 sm:px-8 lg:px-10 lg:pt-10">
      <FadeIn>
        <PageHeader title="Activity" description="Every tap you've made, newest first." />
      </FadeIn>
      <FadeIn delay={0.05}>
        <ActivityList />
      </FadeIn>
    </div>
  );
}
