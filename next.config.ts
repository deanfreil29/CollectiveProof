import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // localhost and 127.0.0.1 are different hosts. The dev server blocks the
  // other one, which leaves the login form as plain HTML and drops the sign-in.
  allowedDevOrigins: ["127.0.0.1"],
  // Member pages read private health data, so they stay dynamic.
  // A shared static cache would be the wrong place for them.
  cacheComponents: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
