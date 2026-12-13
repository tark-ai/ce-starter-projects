import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@ce/little-things-ui", "@ce/little-things-shared"],
  // `next dev` would otherwise write AI-agent instructions and upgrade reminders into AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2048, 3840],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.commercengine.com",
      },
      {
        protocol: "https",
        hostname: "**.commercengine.io",
      },
      {
        protocol: "https",
        hostname: "images.tarkai.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
    ],
  },
};

export default nextConfig;
