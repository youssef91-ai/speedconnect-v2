import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow large upload payloads for speed test
  experimental: {
    serverActions: {
      bodySizeLimit: "55mb",
    },
  },
  // Increase max response body for download test
  async headers() {
    return [
      {
        source: "/api/speed-test/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate" },
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
    ];
  },
};

export default nextConfig;
