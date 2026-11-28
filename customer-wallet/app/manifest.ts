import type { MetadataRoute } from "next";

// Makes the wallet installable on phones ("Add to Home Screen").
// Icons are the M-Tap "M" mark on ink; the maskable one has extra padding
// because Android crops it into a circle or rounded square.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "M-Tap Wallet",
    short_name: "M-Tap",
    description:
      "Activate your M-Tap cards and stickers, set daily spend limits, and freeze a lost token instantly.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FAFAF8",
    theme_color: "#151515",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
