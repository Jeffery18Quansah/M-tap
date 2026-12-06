import { SecuritySection } from "./security-section";
import { ClosingSection } from "./closing-section";
import { MarketingMotion } from "./marketing-motion";
import { PlacesSection } from "./places-section";
import { DoorsSection } from "./doors-section";
import { StepsSection } from "./steps-section";
import { HeroSection } from "./hero-section";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { FaqSection } from "./faq-section";
import { MobileCta } from "./mobile-cta";

// The marketing page, styled like the wallet: the pitch, three steps, a door for customers and one for
// shops, staying safe, where it works, questions, and one last push. Light mode only.
export function MarketingHome() {
  return (
    <MarketingMotion>
      <div className="min-h-screen bg-surface-page text-text-primary">
        <SiteHeader />
        <main>
          <HeroSection />
          <StepsSection />
          <DoorsSection />
          <SecuritySection />
          <PlacesSection />
          <FaqSection />
          <ClosingSection />
        </main>
        <SiteFooter />
        <MobileCta />
      </div>
    </MarketingMotion>
  );
}
