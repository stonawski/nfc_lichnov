import { ArrowRight } from 'lucide-react'
import { Suspense } from 'react'

import { loadHomeMatches } from '@/components/home/match-data'
import { MatchBoard } from '@/components/home/match-board'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { TwoTone } from '@/components/ui/heading'
import { type HeroFact, HeroFacts } from '@/components/ui/page-header'
import { PhotoBackdrop, PhotoBackdropBelow } from '@/components/ui/photo-backdrop'
import { club } from '@/config/club'
import { getCurrentTeamSeason } from '@/lib/matches'
import { getHomeTeams } from '@/lib/teams'

/** Selected when the page loads. */
const DEFAULT_TEAM = 'muzi'

/** Every team's match cards; switching teams in the browser makes no request. */
async function HeroBoard() {
  const data = await loadHomeMatches()
  if (!data) return <ErrorState />
  if (data.teams.length === 0) {
    return (
      <EmptyState title="V rozpisu zatím nejsou žádné zápasy">
        Rozpis nové sezóny doplníme, jakmile ho svaz zveřejní.
      </EmptyState>
    )
  }

  return (
    <MatchBoard
      teams={data.teams}
      initialSlug={
        data.teams.find((team) => team.slug === DEFAULT_TEAM)?.slug ?? data.teams[0].slug
      }
      renderedAt={data.renderedAt}
    />
  )
}

/** Loading shape of the board: the switcher row and the two cards. */
function BoardSkeleton() {
  return (
    <div className="grid gap-4">
      <Skeleton count={1} className="max-w-[480px]" />
      <Skeleton
        shape="card"
        count={2}
        cardClassName="h-76 sm:h-82"
        className="lg:grid-cols-[7fr_5fr] lg:gap-6"
      />
    </div>
  )
}

/** Active teams and the current season (Muži), like Daniel's hero. Facts that fail are left out. */
async function Facts() {
  const [teams, season] = await Promise.all([
    getHomeTeams().catch((error: unknown) => {
      console.error(error)
      return null
    }),
    getCurrentTeamSeason(DEFAULT_TEAM).catch((error: unknown) => {
      console.error(error)
      return null
    }),
  ])

  const facts: HeroFact[] = [
    ...(teams && teams.length > 0 ? [{ value: teams.length, label: 'Aktivních týmů' }] : []),
    ...(season ? [{ value: season.season, label: 'Aktuální sezóna' }] : []),
  ]
  if (facts.length === 0) return null

  return (
    <div className="lg:min-w-[320px]">
      <HeroFacts facts={facts} />
    </div>
  )
}

/**
 * Home hero (DESIGN.md v2, 6.2): eyebrow and the two-tone H1 „Fotbal v / Lichnově." on sand, the
 * match board, then the lead, the buttons and two facts. The field photo sits top right from
 * 1024 px; below that it starts under the H1 and runs on behind the board, whose cards have
 * their own surfaces. At 390 × 844 the next match card starts about 400 px from the top.
 */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-nadpis" className="relative -mt-21 sm:-mt-22">
      <PhotoBackdrop />
      <Container className="pt-33 sm:pt-34 md:pt-42">
        <div className="lg:max-w-[52%]">
          <p className="mb-3 type-eyebrow text-brand-600">Lichnov · od roku {club.founded}</p>
          <h1 id="hero-nadpis" className="type-h1">
            <TwoTone title="Fotbal v" accent="Lichnově." />
          </h1>
        </div>
      </Container>
      <PhotoBackdropBelow />

      <Container className="pt-8 pb-12 md:pt-10 md:pb-16">
        <Suspense fallback={<BoardSkeleton />}>
          <HeroBoard />
        </Suspense>

        <div className="mt-10 grid gap-8 border-t border-brand-900/10 pt-8 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="max-w-[60ch] type-lead text-ink-900">
              Poslední výsledky a nejbližší zápasy všech týmů na jednom místě. Od předpřípravky po
              muže.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/zapasy" iconEnd={ArrowRight}>
                Zobrazit zápasy
              </ButtonLink>
              <ButtonLink href="/tymy" variant="light">
                Naše týmy
              </ButtonLink>
            </div>
          </div>
          <Suspense fallback={null}>
            <Facts />
          </Suspense>
        </div>
      </Container>
    </section>
  )
}
