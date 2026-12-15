import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { ButtonLink } from '@/components/button'
import { Container } from '@/components/container'
import { MatchEvents } from '@/components/matches/match-events'
import { MatchHeader } from '@/components/matches/match-header'
import { MatchLineups } from '@/components/matches/match-lineups'
import { formatDateTime } from '@/lib/kickoff'
import { type MatchDetail, roundLabel } from '@/lib/match-view'
import { getMatchDetail } from '@/lib/matches'

export const revalidate = 300

// Nothing is prerendered at build time: each match renders on its first visit (ISR).
export async function generateStaticParams(): Promise<{ id: string }[]> {
  return []
}

export async function generateMetadata({ params }: PageProps<'/zapasy/[id]'>): Promise<Metadata> {
  const match = await getMatchDetail((await params).id)
  if (!match) notFound()

  const context = [match.competition, roundLabel(match.round)].filter(Boolean)
  return {
    title: `${match.home.name} vs ${match.away.name}`,
    description: [...context, formatDateTime(match.kickoff)].join(', ') + '.',
  }
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Container as="section" className="border-t border-line py-10 first:border-t-0 md:py-14">
      <h2 className="mb-6 text-display-md text-forest md:mb-8">{title}</h2>
      {children}
    </Container>
  )
}

function facts(match: MatchDetail): [string, string][] {
  const rows: [string, string | null][] = [
    ['Hřiště', match.pitch],
    ['Rozhodčí', match.referee],
    ['Diváci', match.audience === null ? null : match.audience.toLocaleString('cs-CZ')],
  ]
  return rows.filter((row): row is [string, string] => row[1] !== null)
}

export default async function MatchPage({ params }: PageProps<'/zapasy/[id]'>) {
  const match = await getMatchDetail((await params).id)
  if (!match) notFound()

  const details = facts(match)
  const hasPeople = match.events.length > 0 || match.lineups.length > 0

  return (
    <article>
      <MatchHeader match={match} />

      {hasPeople && !match.showsNames && (
        <Container className="pt-10 md:pt-14">
          <p className="text-small text-ink/70">Jména hráčů mládeže na webu neuvádíme.</p>
        </Container>
      )}

      <div className="flex flex-col">
        {match.events.length > 0 && (
          <Section title="Průběh">
            <MatchEvents match={match} />
          </Section>
        )}
        {match.lineups.length > 0 && (
          <Section title="Sestavy">
            <MatchLineups match={match} />
          </Section>
        )}
        {details.length > 0 && (
          <Section title="Detaily">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-8 gap-y-4">
              {details.map(([term, value]) => (
                <div key={term} className="contents">
                  <dt className="text-eyebrow text-ink/70">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}
      </div>

      <Container className="border-t border-line py-10 md:py-14">
        <ButtonLink variant="link" href={`/zapasy?tym=${encodeURIComponent(match.team.slug)}`}>
          Zápasy týmu {match.team.name}
        </ButtonLink>
      </Container>
    </article>
  )
}
