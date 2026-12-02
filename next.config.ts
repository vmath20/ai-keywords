import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/onboarding", destination: "/", permanent: false },
      { source: "/explorer", destination: "/report", permanent: false },
      { source: "/tracking", destination: "/report", permanent: false },
      { source: "/citations", destination: "/report", permanent: false },
      { source: "/opportunities", destination: "/report", permanent: false },
      { source: "/trends", destination: "/report", permanent: false },
      { source: "/tools", destination: "/reddit/tools", permanent: false },
      { source: "/tools/shadowban", destination: "/reddit/tools/shadowban", permanent: false },
      { source: "/tools/can-i-post", destination: "/reddit/tools/can-i-post", permanent: false },
      { source: "/tools/best-time", destination: "/reddit/tools/best-time", permanent: false },
      { source: "/tools/related", destination: "/reddit/tools/related", permanent: false },
      { source: "/tools/comments", destination: "/reddit/tools/comments", permanent: false },
      { source: "/tools/:path*", destination: "/reddit/tools", permanent: false },
    ];
  },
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
};

export default nextConfig;
