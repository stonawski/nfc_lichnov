import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PlaceholderPage } from '@/components/placeholder-page'
import { formatKickoff } from '@/lib/kickoff'
import { getMatch } from '@/lib/matches'

export const revalidate = 300

// Nothing is prerendered at build time: each match renders on its first visit (ISR).
export async function generateStaticParams(): Promise<{ id: string }[]> {
  return []
}

export async function generateMetadata({ params }: PageProps<'/zapasy/[id]'>): Promise<Metadata> {
  const match = await getMatch((await params).id)
  if (!match) notFound()

  const competition = match.competition_name ? `${match.competition_name}, ` : ''
  return {
    title: `${match.home_team_name} vs ${match.away_team_name}`,
    description: `${competition}${formatKickoff(match.playing_at)}.`,
  }
}

export default async function MatchPage({ params }: PageProps<'/zapasy/[id]'>) {
  const match = await getMatch((await params).id)
  if (!match) notFound()

  return (
    <PlaceholderPage title={`${match.home_team_name} vs ${match.away_team_name}`} eyebrow="Zápas" />
  )
}
