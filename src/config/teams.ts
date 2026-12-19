/** Per-team display rules, keyed by `teams.slug`. */

/** Slugs with a `--team-*` colour token in globals.css (DESIGN.md section 2). */
const TEAM_COLOR_SLUGS: ReadonlySet<string> = new Set([
  'muzi',
  'dorost',
  'starsi-zaci',
  'starsi-pripravka',
  'mladsi-pripravka',
  'predpripravka',
])

/**
 * CSS colour of a team. DESIGN.md: decorative only (chip stripe, dot), never a surface or text.
 * Unknown teams get brand-900.
 */
export function teamColor(slug: string): string {
  return TEAM_COLOR_SLUGS.has(slug) ? `var(--team-${slug})` : 'var(--color-brand-900)'
}

/** Adult teams. Everyone else is youth: no roster, and the trainings invite new players. */
const ADULT_TEAMS: ReadonlySet<string> = new Set(['muzi'])

export function isAdultTeam(slug: string): boolean {
  return ADULT_TEAMS.has(slug)
}

/** The team's category as the site names it: the team hero chip and the team card eyebrow. */
export function teamCategory(slug: string): 'Dospělí' | 'Mládež' {
  return isAdultTeam(slug) ? 'Dospělí' : 'Mládež'
}

/** „Mládež · 2026/2027" above a team card's name, or the category alone without a season. */
export function teamCardEyebrow(slug: string, season: string | null): string {
  return season ? `${teamCategory(slug)} · ${season}` : teamCategory(slug)
}

/**
 * Teams whose player names may appear on the public site. Youth names stay hidden: FAČR data
 * carries no consent flag (CLAUDE.md). An allowlist, so a new team starts hidden.
 */
const TEAMS_WITH_PUBLIC_NAMES: ReadonlySet<string> = new Set(['muzi'])

export function showsPlayerNames(slug: string): boolean {
  return TEAMS_WITH_PUBLIC_NAMES.has(slug)
}

/**
 * Teams whose hero shows the form circles and the win / draw / loss record (club decision,
 * December 2026). Žáci and přípravky keep the table position and trainings only.
 */
const TEAMS_WITH_FORM: ReadonlySet<string> = new Set(['muzi', 'dorost'])

export function showsTeamForm(slug: string): boolean {
  return TEAMS_WITH_FORM.has(slug)
}
