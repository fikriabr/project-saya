import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // three ships untranspiled ESM examples; Next handles it, but keeping the
  // package on the server-external list avoids double-bundling during build.
  transpilePackages: ["three"],
};

export default nextConfig;
