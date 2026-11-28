import { Bricolage_Grotesque, Geist_Mono, Poppins } from "next/font/google";
import type { Metadata, Viewport } from "next";

import MotionProvider from "@/providers/motion-provider";
import ThemeProvider from "@/providers/theme-provider";
import QueryProvider from "@/providers/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

import "./globals.css";

// Headings
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

// Body text. Poppins isn't a variable font, so each weight we use is listed.
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "M-Tap Wallet",
    template: "%s · M-Tap Wallet",
  },
  description:
    "Activate your M-Tap cards and stickers, set daily spend limits, and freeze a lost token instantly.",
  applicationName: "M-Tap Wallet",
  appleWebApp: {
    capable: true,
    title: "M-Tap",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAF8" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0C" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // next-themes sets the theme class before React hydrates, so the html tag differs on purpose.
      suppressHydrationWarning
      className={cn("h-full antialiased", bricolage.variable, poppins.variable, geistMono.variable)}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          <QueryProvider>
            <MotionProvider>{children}</MotionProvider>
            <Toaster position="top-center" />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
