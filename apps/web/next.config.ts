import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fixed at build time for the footer's copyright line (pages are pre-rendered).
  env: { NEXT_PUBLIC_BUILD_YEAR: String(new Date().getFullYear()) },
  /* config options here */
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
