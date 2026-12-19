import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { JsonLd } from '@/components/json-ld'
import { MatchEvents } from '@/components/matches/match-events'
import { MatchFacts } from '@/components/matches/match-facts'
import { MatchHero } from '@/components/matches/match-header'
import { MatchLineups } from '@/components/matches/match-lineups'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/data-state'
import { PhotoBackdrop } from '@/components/ui/photo-backdrop'
import { recordsScores } from '@/config/competitions'
import { breadcrumbJsonLd } from '@/lib/json-ld'
import { formatDateTime } from '@/lib/kickoff'
import { type MatchDetail, roundLabel } from '@/lib/match-view'
import { getMatchDetail } from '@/lib/matches'
import { SITE_URL } from '@/lib/site-url'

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
    alternates: { canonical: `/zapasy/${match.id}` },
  }
}

/** A white panel of the match report: card, radius xl, sand-200 border, H2 in the h3 look. */
function Panel({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="min-w-0 rounded-lg border border-sand-200 bg-card p-5 sm:rounded-xl md:p-8"
    >
      <h2 id={id} className="mb-6 type-h3 text-brand-900">
        {title}
      </h2>
      {children}
    </section>
  )
}

/**
 * Why a match has no report yet, by its status (DESIGN.md v2, 7, Stavy zápasu). Přípravky play
 * without results, so their report only ever brings the lineup.
 */
function NoReport({ match }: { match: MatchDetail }) {
  const scored = recordsScores(match.team.slug)

  if (match.status === 'scheduled') {
    return scored ? (
      <EmptyState title="Průběh a sestavu doplníme po zápase">
        Jakmile svaz zveřejní zápis o utkání, najdete tady góly, karty, střídání a sestavu.
      </EmptyState>
    ) : (
      <EmptyState title="Sestavu doplníme po zápase">
        Jakmile svaz zveřejní zápis o utkání, najdete tady sestavu. Přípravky hrají bez výsledků.
      </EmptyState>
    )
  }
  if (match.status === 'awaiting-report') {
    return (
      <EmptyState title="Čekáme na zápis o utkání">
        {scored
          ? 'Zápas se odehrál, ale svaz zatím nezveřejnil zápis. Výsledek, průběh a sestavu doplníme, jakmile bude k dispozici.'
          : 'Zápas se odehrál, ale svaz zatím nezveřejnil zápis. Sestavu doplníme, jakmile bude k dispozici.'}
      </EmptyState>
    )
  }
  return (
    <EmptyState title="Stav zápasu svaz neuvádí">
      {scored
        ? 'Výsledek, průběh a sestavu doplníme, jakmile je svaz zveřejní.'
        : 'Sestavu doplníme, jakmile ji svaz zveřejní.'}
    </EmptyState>
  )
}

/** Průběh and Sestava of a played match, each with its own empty state. */
function Report({ match }: { match: MatchDetail }) {
  const scored = recordsScores(match.team.slug)

  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      <Panel id="prubeh" title="Průběh zápasu">
        {match.events.length > 0 ? (
          <MatchEvents match={match} />
        ) : scored ? (
          <EmptyState title="V zápisu nejsou žádné události">
            Svaz k tomuto zápasu nezveřejnil góly, karty ani střídání.
          </EmptyState>
        ) : (
          <EmptyState title="Přípravky hrají bez výsledků">
            Proto u jejich zápasů neuvádíme skóre, góly ani průběh.
          </EmptyState>
        )}
      </Panel>
      <Panel id="sestava" title="Sestava">
        {match.lineups.length > 0 ? (
          <MatchLineups match={match} />
        ) : (
          <EmptyState title="Sestavu svaz nezveřejnil">
            Zápis o utkání k tomuto zápasu sestavu neobsahuje.
          </EmptyState>
        )}
      </Panel>
    </div>
  )
}

export default async function MatchPage({ params }: PageProps<'/zapasy/[id]'>) {
  const match = await getMatchDetail((await params).id)
  if (!match) notFound()

  const hasPeople = match.events.length > 0 || match.lineups.length > 0

  return (
    <article>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: 'Zápasy', path: '/zapasy' },
            { name: `${match.home.name} vs ${match.away.name}`, path: `/zapasy/${match.id}` },
          ],
          SITE_URL,
        )}
      />
      <div className="relative -mt-21 sm:-mt-22">
        <PhotoBackdrop />
        <Container className="pt-29 pb-12 sm:pt-30 md:pt-34 md:pb-16">
          <ButtonLink href="/zapasy" variant="link" size="sm" iconStart={ArrowLeft}>
            Zpět na zápasy
          </ButtonLink>
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_344px] lg:items-start lg:gap-6">
            <MatchHero match={match} />
            <MatchFacts match={match} />
          </div>
        </Container>
      </div>

      <section aria-label="Zápis o utkání" className="bg-white py-12 md:py-16">
        <Container>
          {match.status === 'played' ? <Report match={match} /> : <NoReport match={match} />}
          {hasPeople && !match.showsNames && (
            <p className="mt-6 type-small text-ink-500">Jména hráčů mládeže na webu neuvádíme.</p>
          )}
        </Container>
      </section>
    </article>
  )
}
