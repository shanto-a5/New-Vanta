import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Development-only: allow phones and other devices on the local network to
  // open the dev server by its LAN address (e.g. http://192.168.31.27:3000).
  // Next.js blocks dev-only endpoints such as the HMR websocket for origins it
  // was not started with, which stops the app from hydrating on those hosts.
  // Hostnames only — no scheme, port or path. No effect on production builds.
  allowedDevOrigins: ["192.168.31.27", "127.0.0.1"],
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
  async redirects() {
    // The standalone Rail page was removed; the Rail lives on the homepage.
    return [
      {
        source: "/rail",
        destination: "/#rail",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
