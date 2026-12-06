import type { NextConfig } from "next";
import path from "node:path";

const apiBaseUrl = process.env.MTAP_API_BASE_URL;

if (!apiBaseUrl) {
  throw new Error("MTAP_API_BASE_URL is missing. Copy .env.example to .env.local and set it.");
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    root: path.resolve("."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // /activate calls /api/v1/* on this site, and Next.js forwards it to the Go backend,
  // the same way the Customer Wallet does. Same-origin requests need no CORS setup.
  // Sent with every page: no other site may frame these pages (clickjacking), browsers must not guess
  // content types, and links to other sites don't carry our URLs.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiBaseUrl}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
