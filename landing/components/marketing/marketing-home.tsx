import { SecuritySection } from "./security-section";
import { ClosingSection } from "./closing-section";
import { MarketingMotion } from "./marketing-motion";
import { PathsSection } from "./paths-section";
import { StepsSection } from "./steps-section";
import { HeroSection } from "./hero-section";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { FaqSection } from "./faq-section";
import { MobileCta } from "./mobile-cta";

// The marketing page, top to bottom: the pitch, how it works, a door for customers and one for shops,
// safety, questions, and one last push. Light mode only.
export function MarketingHome() {
  return (
    <MarketingMotion>
      <div className="min-h-screen bg-white text-text-primary">
        <SiteHeader />
        <main>
          <HeroSection />
          <StepsSection />
          <PathsSection />
          <SecuritySection />
          <FaqSection />
          <ClosingSection />
        </main>
        <SiteFooter />
        <MobileCta />
      </div>
    </MarketingMotion>
  );
}
