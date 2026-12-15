import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Pages use route segment config (`export const revalidate`), which Cache Components removes.
  cacheComponents: false,
  // Project rules live in CLAUDE.md; do not let `next dev` write AGENTS.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    // Club logos from the FAČR sync (matches.home_team_logo / away_team_logo).
    remotePatterns: [
      { protocol: 'https', hostname: 'media.datastore1.fotbal.cz', pathname: '/media/**' },
    ],
  },
}

export default nextConfig
