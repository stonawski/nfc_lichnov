import { ArrowLeft, Building2, MapPin, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { JsonLd } from '@/components/json-ld'
import { MatchEvents } from '@/components/matches/match-events'
import { MatchFacts } from '@/components/matches/match-facts'
import { MatchHero } from '@/components/matches/match-header'
import { MatchLineups } from '@/components/matches/match-lineups'
import { matchDescription, matchTitle } from '@/components/matches/match-meta'
import { isClubGround } from '@/components/matches/match-text'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/data-state'
import { InfoTile } from '@/components/ui/info-tile'
import { PhotoBackdrop } from '@/components/ui/photo-backdrop'
import { recordsScores } from '@/config/competitions'
import { club, clubAddressLine, clubGpsLine, clubMapUrl, clubPhoneHref } from '@/config/club'
import { breadcrumbJsonLd } from '@/lib/json-ld'
import { type MatchDetail, matchHref } from '@/lib/match-view'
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

  return {
    title: matchTitle(match),
    description: matchDescription(match),
    alternates: { canonical: matchHref(match) },
  }
}

const ARRIVAL_ID = 'cesta-na-zapas'

/**
 * „Cesta na zápas" before a home match on our pitch: the address with GPS and the map, the club
 * phone and the areál page, as contact tiles (DESIGN.md v2, 7, Detail zápasu).
 */
function Arrival() {
  return (
    <section aria-labelledby={ARRIVAL_ID} className="mb-10 md:mb-12">
      <h2 id={ARRIVAL_ID} className="type-h3 text-brand-900">
        Cesta na zápas
      </h2>
      <p className="mt-2 max-w-[70ch] text-ink-500">
        Hrajeme doma v&nbsp;Lichnově v&nbsp;okrese Nový Jičín, ne v&nbsp;Lichnově u&nbsp;Bruntálu.
        Do navigace zadejte adresu nebo GPS.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-3 lg:gap-6">
        <InfoTile icon={MapPin} label="Adresa hřiště" value={clubAddressLine}>
          <span className="block type-meta text-ink-500 tabular-nums">GPS {clubGpsLine}</span>
          <ButtonLink href={clubMapUrl} external variant="link" size="sm">
            Otevřít na Mapy.cz
          </ButtonLink>
        </InfoTile>
        <InfoTile icon={Phone} label="Telefon klubu" value={club.phone} href={clubPhoneHref} />
        <InfoTile
          icon={Building2}
          label="Sportovní areál"
          value="Tribuna a zázemí"
          href="/klub/areal"
        />
      </div>
    </section>
  )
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
            { name: matchTitle(match), path: matchHref(match) },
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

      <div className="bg-white py-12 md:py-16">
        <Container>
          {match.status === 'scheduled' && isClubGround(match) && <Arrival />}
          <section aria-label="Zápis o utkání">
            {match.status === 'played' ? <Report match={match} /> : <NoReport match={match} />}
            {hasPeople && !match.showsNames && (
              <p className="mt-6 type-small text-ink-500">Jména hráčů mládeže na webu neuvádíme.</p>
            )}
          </section>
        </Container>
      </div>
    </article>
  )
}
