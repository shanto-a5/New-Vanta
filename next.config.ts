import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  images: {
    // All imagery is served locally from public/vanta (synced from the
    // production asset library by scripts/sync-vanta-assets.mjs).
    qualities: [75, 90],
  },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
