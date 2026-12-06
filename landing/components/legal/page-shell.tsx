import type { ReactNode } from "react";

import { MarketingMotion } from "@/components/marketing/marketing-motion";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

interface PageShellInterface {
  children: ReactNode;
}

// The landing site's header and footer around a page other than the home page.
export function PageShell({ children }: PageShellInterface) {
  return (
    <MarketingMotion>
      <div className="flex min-h-screen flex-col bg-white text-text-primary">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </MarketingMotion>
  );
}
