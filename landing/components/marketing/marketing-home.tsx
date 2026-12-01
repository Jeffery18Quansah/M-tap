import { HowItWorksSection } from "./how-it-works-section";
import { SecuritySection } from "./security-section";
import { BusinessSection } from "./business-section";
import { ClosingSection } from "./closing-section";
import { MarketingMotion } from "./marketing-motion";
import { PlacesSection } from "./places-section";
import { StatsSection } from "./stats-section";
import { HeroSection } from "./hero-section";
import { AppsSection } from "./apps-section";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { FaqSection } from "./faq-section";

// The marketing page, top to bottom. Light mode only.
export function MarketingHome() {
  return (
    <MarketingMotion>
      <div className="min-h-screen bg-white text-text-primary">
        <SiteHeader />
        <main>
          <HeroSection />
          <StatsSection />
          <HowItWorksSection />
          <AppsSection />
          <SecuritySection />
          <BusinessSection />
          <PlacesSection />
          <FaqSection />
          <ClosingSection />
        </main>
        <SiteFooter />
      </div>
    </MarketingMotion>
  );
}
