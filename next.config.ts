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
      // Post covers (news.cover_image): public R2 bucket of the media-upload-url Edge Function,
      // keys news/<post id>/<uuid>-<file name>.
      {
        protocol: 'https',
        hostname: 'pub-949c68a2607745a18d42898477705fc3.r2.dev',
        pathname: '/news/**',
      },
      // Team photos (teams.hero_image_url), same bucket, keys club/team-<team id>/<file name>.
      {
        protocol: 'https',
        hostname: 'pub-949c68a2607745a18d42898477705fc3.r2.dev',
        pathname: '/club/**',
      },
    ],
  },
}

export default nextConfig
