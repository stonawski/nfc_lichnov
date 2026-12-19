import { cx } from '@/lib/cx'
import type { LineupPlayer, MatchDetail } from '@/lib/match-view'

type PlayerListProps = {
  title: string
  players: LineupPlayer[]
  /** Without names (youth) the tiles are short, so they sit two and three to a row. */
  named: boolean
}

function PlayerList({ title, players, named }: PlayerListProps) {
  if (players.length === 0) return null

  return (
    <div>
      <h4 className="mb-3 type-eyebrow text-ink-500">{title}</h4>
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
            <span className="w-7 shrink-0 text-right text-[16px] leading-none font-black text-brand-900 tabular-nums">
              {player.number}
            </span>
            <span className="min-w-0 text-[16px] leading-snug font-semibold text-ink-900">
              {player.name ?? 'Hráč'}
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

/**
 * Sestavy (DESIGN.md v2, 7, Detail zápasu): starting XI and substitutes per side in white tiles,
 * radius md, sand-200 ring, the shirt number tabular. The FAČR sync only stores our side.
 */
export function MatchLineups({ match }: { match: MatchDetail }) {
  return (
    <div className="flex flex-col gap-8">
      {match.lineups.map((lineup) => (
        <div key={lineup.side}>
          <h3 className="mb-4 type-subtitle text-brand-900">
            {lineup.side === 'home' ? match.home.name : match.away.name}
          </h3>
          <div className="flex flex-col gap-6">
            <PlayerList
              title="Základní sestava"
              players={lineup.starters}
              named={match.showsNames}
            />
            <PlayerList title="Náhradníci" players={lineup.substitutes} named={match.showsNames} />
          </div>
        </div>
      ))}
    </div>
  )
}
