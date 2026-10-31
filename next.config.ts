import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/sitewebcouscousbabel",
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    unoptimized: true
  },
  experimental: {
    optimizePackageImports: ["framer-motion"]
  }
};

export default nextConfig;
