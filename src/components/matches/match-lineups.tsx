import type { LineupPlayer, MatchDetail } from '@/lib/match-view'

function PlayerList({ title, players }: { title: string; players: LineupPlayer[] }) {
  if (players.length === 0) return null

  return (
    <div>
      <h4 className="mb-2 text-eyebrow text-ink/70">{title}</h4>
      <ol className="border-t border-line">
        {players.map((player) => (
          <li key={player.id} className="flex items-baseline gap-3 border-b border-line py-2">
            <span className="w-7 shrink-0 text-right font-bold text-forest tabular-nums">
              {player.number}
            </span>
            <span>
              {player.name ?? 'Hráč'}
              {player.captain && (
                <>
                  {' '}
                  <abbr title="kapitán" className="no-underline">
                    (K)
                  </abbr>
                </>
              )}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Sestavy: starting XI and substitutes per side. The FAČR sync only stores our side. */
export function MatchLineups({ match }: { match: MatchDetail }) {
  return (
    <div className="flex flex-col gap-10">
      {match.lineups.map((lineup) => (
        <div key={lineup.side}>
          <h3 className="mb-4 text-body font-bold text-forest">
            {lineup.side === 'home' ? match.home.name : match.away.name}
          </h3>
          <div className="grid gap-8 md:grid-cols-2 md:gap-10">
            <PlayerList title="Základní sestava" players={lineup.starters} />
            <PlayerList title="Náhradníci" players={lineup.substitutes} />
          </div>
        </div>
      ))}
    </div>
  )
}
