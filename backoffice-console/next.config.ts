import type { NextConfig } from "next";

const apiBaseUrl = process.env.MTAP_API_BASE_URL;

if (!apiBaseUrl) {
  throw new Error(
    "MTAP_API_BASE_URL is missing. Copy .env.example to .env.local and set it.",
  );
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The browser calls /api/v1/* on this app, and Next.js forwards it to the Go backend.
  // Same-origin requests avoid CORS and let the backend's HttpOnly auth cookies work.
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
