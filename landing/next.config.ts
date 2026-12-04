import type { NextConfig } from "next";
import path from "node:path";

const apiBaseUrl = process.env.MTAP_API_BASE_URL;

if (!apiBaseUrl) {
  throw new Error("MTAP_API_BASE_URL is missing. Copy .env.example to .env.local and set it.");
}

const nextConfig: NextConfig = {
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
