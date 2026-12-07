import FadeIn from "@/components/fade-in";

import RecentActivity from "./_components/recent-activity";
import SpendBanner from "./_components/spend-banner";
import PastSpending from "./_components/past-spending";
import HomeHeader from "./_components/home-header";
import TokenCards from "./_components/token-cards";
import HomeAside from "./_components/home-aside";

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function HomePage() {
  return (
    <div className="flex flex-col gap-8 px-5 pt-4 pb-10 sm:px-8 lg:px-10 lg:pt-10 xl:flex-row">
      <div className="flex min-w-0 flex-1 flex-col gap-8">
        <FadeIn>
          <HomeHeader />
        </FadeIn>
        <FadeIn delay={0.05}>
          <SpendBanner />
        </FadeIn>
        <FadeIn delay={0.08}>
          <PastSpending />
        </FadeIn>
        <FadeIn delay={0.1}>
          <TokenCards />
        </FadeIn>
        <FadeIn delay={0.15}>
          <RecentActivity />
        </FadeIn>
      </div>

      <FadeIn delay={0.2} className="xl:w-80 xl:shrink-0">
        <HomeAside />
      </FadeIn>
    </div>
  );
}
