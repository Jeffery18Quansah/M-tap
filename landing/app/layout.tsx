import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Poppins } from "next/font/google";
import "./globals.css";

// The wallet's pair: Bricolage Grotesque for headings, Poppins for body text.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "M-Tap — A simpler way to pay",
  description: "Make everyday payments simpler with M-Tap. Link your card to mobile money, then tap and confirm on your phone.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFCC00",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${bricolage.variable} ${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-surface-page text-text-primary font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
