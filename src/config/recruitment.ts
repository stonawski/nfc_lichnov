/**
 * Teams a parent can pick in the recruitment form on /nabor, and the team suggested from the
 * child's year of birth. Slugs and names match `teams` in Supabase; the age limits are the FAČR
 * categories (U7 to U19). The club has no mladší žáci (U13), so 12 and 13 year olds are suggested
 * for starší žáci; the parent can change the suggestion and the coach decides (ověřit s klubem).
 */

export type RecruitmentTeam = {
  slug: string
  name: string
  /** FAČR category: a player may be at most this old in the second year of the season. */
  under: number
}

/** Youngest first. */
export const RECRUITMENT_TEAMS: readonly RecruitmentTeam[] = [
  { slug: 'predpripravka', name: 'Předpřípravka', under: 7 },
  { slug: 'mladsi-pripravka', name: 'Mladší přípravka', under: 9 },
  { slug: 'starsi-pripravka', name: 'Starší přípravka', under: 11 },
  { slug: 'starsi-zaci', name: 'Starší žáci', under: 15 },
  { slug: 'dorost', name: 'Dorost', under: 19 },
]

/** Youngest and oldest child the form accepts, as age reached in the current calendar year. */
export const YOUNGEST_AGE = 3
export const OLDEST_AGE = 19

export function recruitmentTeam(slug: string): RecruitmentTeam | undefined {
  return RECRUITMENT_TEAMS.find((team) => team.slug === slug)
}

/** Year in which the current FAČR season started: seasons run from 1 July to 30 June. */
export function seasonStartYear(now: Date): number {
  return now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1
}

/** Birth years the form accepts, oldest first. */
export function birthYearRange(now: Date): { min: number; max: number } {
  const year = now.getFullYear()
  return { min: year - OLDEST_AGE, max: year - YOUNGEST_AGE }
}

/** A year the form accepts (`birthYearRange`); only such a year gets a team suggestion. */
export function isAcceptedBirthYear(birthYear: number, now: Date): boolean {
  const { min, max } = birthYearRange(now)
  return Number.isInteger(birthYear) && birthYear >= min && birthYear <= max
}

/**
 * Teams in the order of `RECRUITMENT_TEAMS`, youngest first, for parents scanning for their
 * child's team. Teams the form does not list keep their order at the end.
 */
export function youngestFirst<T extends { slug: string }>(teams: readonly T[]): T[] {
  const rank = (slug: string) => {
    const index = RECRUITMENT_TEAMS.findIndex((team) => team.slug === slug)
    return index === -1 ? RECRUITMENT_TEAMS.length : index
  }
  return [...teams].sort((a, b) => rank(a.slug) - rank(b.slug))
}

/**
 * Photo of the share image of /nabor: the team photo of the youngest team in the form that has
 * one (published by the club on that team's page and share image), or null for the field photo.
 */
export function recruitmentPhoto(
  teams: readonly { slug: string; heroImage: string | null }[],
): string | null {
  const youth = youngestFirst(teams.filter((team) => recruitmentTeam(team.slug) !== undefined))
  return youth.find((team) => team.heroImage)?.heroImage ?? null
}

/**
 * Team suggested for a child born in `birthYear`: the youngest category the child still fits in
 * this season. Too old for dorost gives null (the form then says „Nevím, poraďte").
 */
export function suggestTeam(birthYear: number, now: Date): RecruitmentTeam | null {
  if (!Number.isInteger(birthYear)) return null
  const age = seasonStartYear(now) + 1 - birthYear
  return RECRUITMENT_TEAMS.find((team) => age <= team.under) ?? null
}
