import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Keep the AGENTS.md rules (pointing AI tools at the docs for this
    // Next.js version), but don't add instructions telling them to act on
    // upgrade reminders. Upgrades are done deliberately, by hand.
    agentUpgrade: false,
  },
};

export default nextConfig;
