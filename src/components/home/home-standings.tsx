import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { ButtonLink } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { TwoTone } from '@/components/ui/heading'
import { StandingsTable } from '@/components/ui/standings-table'
import { teamCompetitionLabel } from '@/config/competitions'
import { type CurrentTeamSeason, getCurrentTeamSeason } from '@/lib/matches'
import { type Standings, getStandings } from '@/lib/standings'
import { standingsWindow } from '@/lib/standings-view'

const TEAM = 'muzi'
const TITLE_ID = 'tabulka-muzi'

type Loaded = { standings: Standings | null; season: CurrentTeamSeason | null } | null

async function load(): Promise<Loaded> {
  try {
    const [standings, season] = await Promise.all([getStandings(TEAM), getCurrentTeamSeason(TEAM)])
    return { standings, season }
  } catch (error) {
    console.error(error)
    return null
  }
}

/**
 * The dark panel around the table (DESIGN.md v2, 7, Tabulka soutěže): brand-900, radius 2xl, the
 * heading on the left (sticky from 1024 px), the card field with the table on the right.
 */
function Panel({ aside, children }: { aside?: ReactNode; children: ReactNode }) {
  const competition = teamCompetitionLabel(TEAM)
  return (
    <section aria-labelledby={TITLE_ID} className="bg-sand-100 py-16 md:py-24">
      <Container>
        <div className="grid grid-cols-1 gap-8 rounded-xl bg-brand-900 px-6 py-8 text-white sm:rounded-2xl sm:px-8 md:px-10 md:py-12 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-start lg:gap-10">
          <div className="lg:sticky lg:top-28">
            <p className="mb-3 type-eyebrow text-mint">Muži · {competition}</p>
            <h2 id={TITLE_ID} className="type-h2 text-balance">
              <TwoTone title="Tabulka" accent="bez hledání." onDark />
            </h2>
            <p className="mt-4 max-w-[40ch] type-body text-on-dark-muted">
              Pozice týmu Muži v tabulce na první pohled. Řádek Lichnova je zvýrazněný, celou
              tabulku najdete na stránce týmu.
            </p>
            {aside}
            <ButtonLink
              href={`/tymy/${TEAM}`}
              variant="on-dark"
              size="sm"
              iconEnd={ArrowRight}
              className="mt-8"
            >
              Celá tabulka
            </ButtonLink>
          </div>
          <div className="rounded-lg bg-card p-2 text-ink-900 sm:p-3">{children}</div>
        </div>
      </Container>
    </section>
  )
}

export function HomeStandingsSkeleton() {
  return (
    <Panel>
      <Skeleton count={5} />
    </Panel>
  )
}

/** Muži's table on the home page: five rows around Lichnov, the season and our position. */
export async function HomeStandings() {
  const data = await load()
  if (!data) {
    return (
      <Panel>
        <ErrorState />
      </Panel>
    )
  }

  const { standings, season } = data
  if (!standings) {
    return (
      <Panel>
        <EmptyState title="Tabulka zatím není k dispozici">
          Zobrazí se tady, jakmile ji svaz po prvních zápasech sezóny zveřejní.
        </EmptyState>
      </Panel>
    )
  }

  const ours = standings.rows.find((row) => row.ours)
  return (
    <Panel
      aside={
        <div className="mt-6 flex flex-wrap gap-2">
          {season && <Chip variant="dark">Sezóna {season.season}</Chip>}
          {ours?.rank != null && <Chip variant="rank">{ours.rank}. místo</Chip>}
        </div>
      }
    >
      <StandingsTable
        standings={standings}
        rows={standingsWindow(standings.rows)}
        caption={`Tabulka týmu Muži, ${teamCompetitionLabel(TEAM)}, výřez kolem NFC Lichnov`}
        framed={false}
      />
    </Panel>
  )
}
