import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "110mb",   // accommodate 2× 8MB × 3 workers + overhead
    },
  },
  async headers() {
    return [
      {
        // Speed test endpoints: no cache, no compression, CORS restricted
        source: "/api/speed-test/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate" },
          { key: "Pragma",        value: "no-cache" },
          { key: "Expires",       value: "0" },
          // Restrict CORS to your own origin only
          { key: "Access-Control-Allow-Origin",  value: "https://speedconnect.ai" },
          { key: "Access-Control-Allow-Methods", value: "GET, POST, HEAD, OPTIONS" },
          // Critical: tell proxies/CDNs NOT to compress — compression inflates results
          { key: "Content-Encoding", value: "identity" },
        ],
      },
      {
        source: "/api/ping-test",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate" },
          { key: "Pragma",        value: "no-cache" },
        ],
      },
      {
        // IP info: private cache — never share between users
        source: "/api/ip-info",
        headers: [
          { key: "Cache-Control", value: "private, max-age=3600" },
        ],
      },
    ];
  },
  // Ensure the streaming download route isn't statically optimised
  async rewrites() {
    return [];
  },
};

export default nextConfig;
