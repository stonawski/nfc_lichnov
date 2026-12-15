import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PlaceholderPage } from '@/components/placeholder-page'
import { getTeamBySlug } from '@/lib/teams'

export const revalidate = 3600

// Nothing is prerendered at build time: each team renders on its first visit (ISR).
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return []
}

export async function generateMetadata({ params }: PageProps<'/tymy/[slug]'>): Promise<Metadata> {
  const team = await getTeamBySlug((await params).slug)
  if (!team) notFound()

  return {
    title: team.name,
    description: `${team.name} NFC Lichnov: soupiska, zápasy a tabulka.`,
  }
}

export default async function TeamPage({ params }: PageProps<'/tymy/[slug]'>) {
  const team = await getTeamBySlug((await params).slug)
  if (!team) notFound()

  return <PlaceholderPage title={team.name} eyebrow="Týmy" />
}
