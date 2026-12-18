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
    // FAČR media: club logos (matches.*_team_logo, standings.club_logo) and player photos
    // (players.facr_photo_url, stored as is.fotbal.cz, which 404s; see src/lib/roster-view.ts).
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
      // Player and staff photos uploaded in the admin (players.photo_url, staff.photo_url).
      {
        protocol: 'https',
        hostname: 'pub-949c68a2607745a18d42898477705fc3.r2.dev',
        pathname: '/players/**',
      },
      {
        protocol: 'https',
        hostname: 'pub-949c68a2607745a18d42898477705fc3.r2.dev',
        pathname: '/staff/**',
      },
      // Gallery photos and covers (gallery_images.image_url, galleries.cover_image), same
      // bucket, keys galleries/<gallery id>/<uuid>-<file name> (media-upload-url, scope "gallery").
      {
        protocol: 'https',
        hostname: 'pub-949c68a2607745a18d42898477705fc3.r2.dev',
        pathname: '/galleries/**',
      },
    ],
  },
}

export default nextConfig
