/**
 * Readable competition names. FAČR sends generic names ("8. liga") or names with codes
 * ("6. liga dorostu (6.LD) sk. C"); DESIGN.md forbids codes in the UI.
 */

type TeamCompetition = {
  /** FAČR competition this name belongs to (team_seasons.facr_competition_id). */
  facrCompetitionId: number
  name: string
  /**
   * Drawn matches go to a penalty shootout: the winner gets 2 points, the loser 1, and FAČR
   * counts them as wins and losses in the table.
   */
  penaltyShootouts?: boolean
}

/**
 * By `teams.slug`, season 2026/2027. All five are run by OFS Nový Jičín. A match from another
 * competition (a new season, a cup) falls back to FAČR's own name instead of a wrong label.
 */
export const teamCompetitions: Record<string, TeamCompetition> = {
  muzi: { facrCompetitionId: 72171, name: 'Okresní přebor Nový Jičín', penaltyShootouts: true },
  dorost: { facrCompetitionId: 72295, name: '6. liga dorostu, sk. C' },
  'starsi-zaci': { facrCompetitionId: 72302, name: '5. liga starších žáků, sk. B' },
  'starsi-pripravka': { facrCompetitionId: 72368, name: 'Starší přípravky, sk. A' },
  'mladsi-pripravka': { facrCompetitionId: 72379, name: 'Mladší přípravky, sk. A' },
}

/** The team's league this season, or „Turnaje" for teams that only play tournaments. */
export function teamCompetitionLabel(teamSlug: string): string {
  return teamCompetitions[teamSlug]?.name ?? 'Turnaje'
}

/** True when draws in FAČR competition `facrCompetitionId` are decided by penalties. */
export function decidesDrawsByPenalties(facrCompetitionId: number): boolean {
  return Object.values(teamCompetitions).some(
    (competition) =>
      competition.facrCompetitionId === facrCompetitionId && competition.penaltyShootouts === true,
  )
}

/** Name to show for a match of `teamSlug` in FAČR competition `facrCompetitionId`. */
export function competitionLabel(
  teamSlug: string,
  facrCompetitionId: number | null,
  facrName: string | null,
): string {
  const known = teamCompetitions[teamSlug]
  if (known && known.facrCompetitionId === facrCompetitionId) return known.name
  return facrName ?? ''
}

/**
 * Přípravky play without results: FAČR stores every one of their played matches as 0:0 with
 * no goal events, so a score shown for them would be false.
 */
const TEAMS_WITHOUT_SCORES: ReadonlySet<string> = new Set([
  'starsi-pripravka',
  'mladsi-pripravka',
  'predpripravka',
])

/** False when the team's matches carry no real score. */
export function recordsScores(teamSlug: string): boolean {
  return !TEAMS_WITHOUT_SCORES.has(teamSlug)
}
