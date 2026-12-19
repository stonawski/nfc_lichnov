/**
 * Season statistics of a team's players (DESIGN.md v2, 7, Týmy, Statistiky sezóny), ported from
 * Daniel's team page on `main`. Pure functions on `PlayerView`, unit tested. Only teams that show
 * player names get the table (CLAUDE.md, Privacy).
 */

import type { PlayerView } from '@/lib/roster-view'

export type SeasonMetric = 'goals' | 'matches' | 'yellow' | 'red' | 'rate'

export type SeasonMetricOption = {
  id: SeasonMetric
  /** Tab label. */
  label: string
  /** Column heading of the table. */
  short: string
  /** Full name of the column, for its `abbr` title and the summary card. */
  title: string
}

export const SEASON_METRICS: readonly SeasonMetricOption[] = [
  { id: 'goals', label: 'Góly', short: 'G', title: 'Góly' },
  { id: 'matches', label: 'Zápasy', short: 'Z', title: 'Odehrané zápasy' },
  { id: 'yellow', label: 'Žluté karty', short: 'ŽK', title: 'Žluté karty' },
  { id: 'red', label: 'Červené karty', short: 'ČK', title: 'Červené karty' },
  { id: 'rate', label: 'Góly na zápas', short: 'G/Z', title: 'Góly na zápas' },
]

/** Goals per match; 0 for a player without a match. */
export function goalRate(player: Pick<PlayerView, 'goals' | 'matches'>): number {
  return player.matches > 0 ? player.goals / player.matches : 0
}

export function metricValue(player: PlayerView, metric: SeasonMetric): number {
  switch (metric) {
    case 'goals':
      return player.goals
    case 'matches':
      return player.matches
    case 'yellow':
      return player.yellowCards
    case 'red':
      return player.redCards
    case 'rate':
      return goalRate(player)
  }
}

const rateFormat = new Intl.NumberFormat('cs-CZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** "4", or "0,36" for goals per match (two decimals, Czech comma). */
export function formatMetric(value: number, metric: SeasonMetric): string {
  return metric === 'rate' ? rateFormat.format(value) : String(value)
}

export type RankedPlayer = PlayerView & { rank: number; value: number }

/**
 * Players by `metric` (most first), then by goals, matches and name. Players level on the metric
 * share a rank: 1, 2, 2, 4. The rate compares the rounded value, so 0,33 and 0,33 tie as shown.
 */
export function rankSeason(players: PlayerView[], metric: SeasonMetric): RankedPlayer[] {
  const shown = (player: PlayerView) =>
    metric === 'rate' ? Math.round(goalRate(player) * 100) / 100 : metricValue(player, metric)

  const sorted = [...players].sort(
    (a, b) =>
      shown(b) - shown(a) ||
      b.goals - a.goals ||
      b.matches - a.matches ||
      a.name.localeCompare(b.name, 'cs'),
  )

  let rank = 0
  return sorted.map((player, index) => {
    const value = shown(player)
    if (index === 0 || value !== shown(sorted[index - 1])) rank = index + 1
    return { ...player, rank, value }
  })
}

/**
 * The summary cards: the leader of the metric and the value. Null when nobody has a value above
 * 0 yet (no red card in the season), so the card says so instead of crowning a random player.
 * `others` counts the players who share first place.
 */
export function metricLeader(
  ranked: RankedPlayer[],
): { player: RankedPlayer; others: number } | null {
  const first = ranked[0]
  if (!first || first.value <= 0) return null
  return { player: first, others: ranked.filter((player) => player.rank === 1).length - 1 }
}
