import type { MatchClub, MatchResult, Score } from '@/lib/match-view'

/*
 * Props of the home page match cards. They cross from the server to the client switcher, so
 * they are plain data: instants as ISO strings, dates and times already formatted in Prague
 * time on the server (`@/lib/kickoff`).
 */

export type HomeFixture = {
  id: string
  /** Real kickoff instant, ISO 8601 (`kickoffInstant`, never `playing_at` itself). */
  kickoff: string
  /** "ne 21. 3. 2027" */
  date: string
  /** "ne 21. 3." */
  shortDate: string
  /** "sobota 21. 3.", with the year when the kickoff is in another year: "neděle 21. 3. 2027" */
  weekdayDate: string
  /** "15:00" */
  time: string
  isHome: boolean
  home: MatchClub
  away: MatchClub
  /** "14. kolo" */
  round: string | null
  /** Readable competition name. */
  competition: string
  pitch: string | null
  /** Mapy.cz link for the pitch, or null without a pitch. */
  mapUrl: string | null
}

export type HomeResult = {
  id: string
  /** "so 7. 11. 2026" */
  date: string
  isHome: boolean
  home: MatchClub
  away: MatchClub
  score: Score
  penalties: Score | null
  /** A draw decided by a shoot-out counts as a win or a loss (`onPenalties`). */
  result: MatchResult | null
  onPenalties: boolean
  /** "14. kolo" */
  round: string | null
  /** Readable competition name. */
  competition: string
  /** "Góly: Petr Novák 2, Jan Svoboda"; null without public names or goals. */
  scorers: string | null
  /** "Sedlnice · 50 diváků"; null when FAČR has neither. */
  venue: string | null
}

export type HomeTeam = {
  slug: string
  name: string
  /** CSS colour, decorative only (DESIGN.md). */
  color: string
  /** False for přípravky: the second card lists fixtures instead of results. */
  recordsScores: boolean
  /** Still featured at render time, soonest first (see `getHomeMatchData`). */
  fixtures: HomeFixture[]
  /** Newest first, at most two. */
  results: HomeResult[]
}
