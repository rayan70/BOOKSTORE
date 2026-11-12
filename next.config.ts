import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Database drivers run as normal Node.js packages, not bundled.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
};

export default nextConfig;
