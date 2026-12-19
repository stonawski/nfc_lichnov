import { FormationPitch } from '@/components/matches/formation-pitch'
import { cx } from '@/lib/cx'
import { pitchLayout, showsPitch } from '@/lib/formation'
import type { Lineup, LineupPlayer, MatchDetail } from '@/lib/match-view'
import { positionLabel } from '@/lib/roster-view'

type PlayerListProps = {
  title: string
  players: LineupPlayer[]
  /** Without names (youth) the tiles are short, so they sit two and three to a row. */
  named: boolean
  /** h5 when the list is part of the starting XI under the pitch. */
  heading?: 'h4' | 'h5'
}

function PlayerList({ title, players, named, heading: Heading = 'h4' }: PlayerListProps) {
  if (players.length === 0) return null

  return (
    <div>
      <Heading className="mb-3 type-eyebrow text-ink-500">{title}</Heading>
      <ol
        className={cx(
          'grid gap-2',
          named
            ? 'sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2'
            : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3',
        )}
      >
        {players.map((player) => (
          <li
            key={player.id}
            className="flex min-h-12 items-center gap-3 rounded-md bg-white px-3 py-2 ring-1 ring-sand-200"
          >
            <span className="w-7 shrink-0 text-right text-[1rem] leading-none font-black text-brand-900 tabular-nums">
              {player.number}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-[1rem] leading-snug font-semibold text-ink-900">
                {player.name ?? 'Hráč'}
              </span>
              {player.position && (
                <span className="type-meta text-ink-500">{positionLabel(player.position)}</span>
              )}
            </span>
            {player.captain && (
              <abbr
                title="kapitán"
                className="ml-auto shrink-0 rounded-full bg-brand-50 px-2 py-0.5 type-meta text-brand-700 no-underline"
              >
                K
              </abbr>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Základní sestava: on the pitch for our team when enough positions are known, else a list. */
function Starters({ lineup, match, team }: { lineup: Lineup; match: MatchDetail; team: string }) {
  const ours = lineup.side === (match.isHome ? 'home' : 'away')
  const layout = match.showsNames && ours ? pitchLayout(lineup.starters) : null

  if (!layout || !showsPitch(layout)) {
    return (
      <PlayerList title="Základní sestava" players={lineup.starters} named={match.showsNames} />
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h4 className="mb-3 type-eyebrow text-ink-500">Základní sestava</h4>
        <FormationPitch layout={layout} team={team} />
      </div>
      <PlayerList title="Bez uvedené pozice" players={layout.unplaced} named heading="h5" />
    </div>
  )
}

/**
 * Sestavy (DESIGN.md v2, 7, Detail zápasu): the starting XI (on the formation pitch for teams
 * that show names) and substitutes per side in white tiles, radius md, sand-200 ring, the shirt
 * number tabular. The FAČR sync only stores our side.
 */
export function MatchLineups({ match }: { match: MatchDetail }) {
  return (
    <div className="flex flex-col gap-8">
      {match.lineups.map((lineup) => {
        const team = lineup.side === 'home' ? match.home.name : match.away.name
        return (
          <div key={lineup.side}>
            <h3 className="mb-4 type-subtitle text-brand-900">{team}</h3>
            <div className="flex flex-col gap-6">
              <Starters lineup={lineup} match={match} team={team} />
              <PlayerList
                title="Náhradníci"
                players={lineup.substitutes}
                named={match.showsNames}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
