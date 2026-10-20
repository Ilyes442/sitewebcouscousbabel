import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/sitewebcouscousbabel",
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["framer-motion"]
  }
};

export default nextConfig;
