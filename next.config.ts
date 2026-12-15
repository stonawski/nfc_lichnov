import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Pages use route segment config (`export const revalidate`), which Cache Components removes.
  cacheComponents: false,
  // Project rules live in CLAUDE.md; do not let `next dev` write AGENTS.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
}

export default nextConfig
