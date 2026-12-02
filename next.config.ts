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
