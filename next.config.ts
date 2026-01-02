import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Use empty turbopack config to silence the webpack warning
  turbopack: {},
  // PWA will be handled by a service worker manually for Next.js 16 compatibility
};

export default nextConfig;
