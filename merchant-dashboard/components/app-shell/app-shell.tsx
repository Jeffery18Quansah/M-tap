import type { ReactNode } from "react";

import ReviewBanner from "./review-banner";
import BottomNav from "./bottom-nav";
import Sidebar from "./sidebar";

interface AppShellInterface {
  children: ReactNode;
}

// Phone: full-width page with a bottom bar.
// Desktop: flat and edge to edge. The dark sidebar runs the full height of the window,
// and only the page area scrolls.
export default function AppShell({ children }: AppShellInterface) {
  return (
    <div className="flex min-h-dvh flex-1 lg:h-dvh">
      <Sidebar />
      <main className="min-w-0 flex-1 pb-28 lg:overflow-y-auto lg:pb-0">
        <ReviewBanner />
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
