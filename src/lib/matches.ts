import 'server-only'

import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import { recordsScores } from '@/config/competitions'
import { showsPlayerNames, teamColor } from '@/config/teams'
import { isFeatured } from '@/lib/countdown'
import {
  type EventRecord,
  type MatchDetail,
  type MatchTeam,
  type MatchView,
  isUpcoming,
  pastMatches,
  toMatchDetail,
  toMatchView,
} from '@/lib/match-view'
import type { SitemapMatch } from '@/lib/sitemap-entries'
import { createClient } from '@/lib/supabase/server'

/**
 * Match data from the FAČR sync (daily). Raw rows are cached for five minutes; mapping to
 * `MatchView` happens per request, so "next" and "upcoming" use the current time.
 */
const REVALIDATE_SECONDS = 300
const CACHE_TAGS = ['matches']

const MATCH_COLUMNS =
  'id, team_id, season, playing_at, home_team_facr_id, home_team_name, home_team_logo, away_team_facr_id, away_team_name, away_team_logo, facr_competition_id, competition_name, round, state, score_home, score_away, penalty_score_home, penalty_score_away, manual_override, manual_score_home, manual_score_away, manual_penalty_score_home, manual_penalty_score_away, pitch_name, referee_name, audience_count'
const EVENT_COLUMNS =
  'event_key, event_type, team_side, player_name, opponent_name, match_minute, extra_minute'

const SEASON_SELECT =
  `${MATCH_COLUMNS}, teams!inner(slug, name, sort_order, facr_team_id), match_events(${EVENT_COLUMNS})` as const
const DETAIL_SELECT =
  `${MATCH_COLUMNS}, teams!inner(slug, name, facr_team_id), match_events(${EVENT_COLUMNS}), match_players(id, team_side, lineup_type, number, position, captain, players(first_name, last_name, position))` as const

type TeamSeason = {
  team_id: string
  season: string
  facr_team_id: number
  facr_competition_id: number
  active: boolean
  teams: { slug: string; name: string; sort_order: number | null; active: boolean }
}

/** Our FAČR team id per team and season (youth ids live here, not in `teams`), with the team. */
const loadTeamSeasons = unstable_cache(
  async (): Promise<TeamSeason[]> => {
    const { data, error } = await createClient()
      .from('team_seasons')
      .select(
        'team_id, season, facr_team_id, facr_competition_id, active, teams!inner(slug, name, sort_order, active)',
      )

    if (error) throw new Error(`Loading team seasons failed: ${error.message}`)
    return data
  },
  ['team-seasons'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

/** Rows of the teams playing `season`: an active `team_seasons` row of an active team. */
function activeTeamSeasons(teamSeasons: TeamSeason[], season: string): TeamSeason[] {
  return teamSeasons.filter((row) => row.season === season && row.active && row.teams.active)
}

/** Latest season with an active team ("2026/2027"), or null. */
function currentSeason(teamSeasons: TeamSeason[]): string | null {
  const seasons = teamSeasons.filter((row) => row.active).map((row) => row.season)
  return seasons.sort().at(-1) ?? null
}

function ourFacrTeamId(
  row: { team_id: string; season: string | null; teams: { facr_team_id: number | null } },
  teamSeasons: TeamSeason[],
): number | null {
  const teamSeason = teamSeasons.find(
    (candidate) => candidate.team_id === row.team_id && candidate.season === row.season,
  )
  return teamSeason?.facr_team_id ?? row.teams.facr_team_id
}

/** Youth names never leave the loaders: FAČR data has no consent flag (CLAUDE.md). */
function redactEvents(slug: string, events: EventRecord[]): EventRecord[] {
  if (showsPlayerNames(slug)) return events
  return events.map((event) => ({ ...event, player_name: null, opponent_name: null }))
}

const loadSeasonMatches = unstable_cache(
  async (season: string) => {
    const { data, error } = await createClient()
      .from('matches')
      .select(SEASON_SELECT)
      .eq('season', season)
      .order('playing_at', { ascending: true })
      .order('id', { ascending: true })

    if (error) throw new Error(`Loading matches of ${season} failed: ${error.message}`)
    return data.map((row) => ({
      ...row,
      match_events: redactEvents(row.teams.slug, row.match_events),
    }))
  },
  ['season-matches'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

export type CurrentTeamSeason = {
  teamId: string
  season: string
  /** Our FAČR team id this season, e.g. to find our row in the standings. */
  facrTeamId: number
  facrCompetitionId: number
}

/** The current season („2026/2027"), or null before any team has an active season. */
export async function getCurrentSeason(): Promise<string | null> {
  return currentSeason(await loadTeamSeasons())
}

/**
 * The team's active `team_seasons` row of the current season, or null. Null also means the
 * team plays no league matches this season (předpřípravka only plays tournaments).
 */
export async function getCurrentTeamSeason(teamSlug: string): Promise<CurrentTeamSeason | null> {
  const teamSeasons = await loadTeamSeasons()
  const season = currentSeason(teamSeasons)
  if (!season) return null
  const row = activeTeamSeasons(teamSeasons, season).find((r) => r.teams.slug === teamSlug)
  return row
    ? {
        teamId: row.team_id,
        season: row.season,
        facrTeamId: row.facr_team_id,
        facrCompetitionId: row.facr_competition_id,
      }
    : null
}

export type SeasonTeam = { slug: string; name: string }

type Season = { matches: MatchView[]; teams: SeasonTeam[] }

/** The current season's matches in kickoff order, and the teams that play in it. */
const getSeason = cache(async (): Promise<Season> => {
  const teamSeasons = await loadTeamSeasons()
  const season = currentSeason(teamSeasons)
  if (!season) return { matches: [], teams: [] }

  const rows = await loadSeasonMatches(season)
  // Mapped per request (rows are cached), so statuses follow the clock.
  const now = Date.now()
  const matches = rows
    .map((row) => toMatchView(row, ourFacrTeamId(row, teamSeasons), now))
    .sort((a, b) => a.kickoff.getTime() - b.kickoff.getTime())

  const teams = new Map<string, SeasonTeam & { order: number }>()
  for (const { teams: team } of rows) {
    teams.set(team.slug, {
      slug: team.slug,
      name: team.name,
      order: team.sort_order ?? Number.MAX_SAFE_INTEGER,
    })
  }

  return {
    matches,
    teams: [...teams.values()]
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'cs'))
      .map(({ slug, name }) => ({ slug, name })),
  }
})

/** All matches of the current season in kickoff order, optionally of one team (`teams.slug`). */
export async function getSeasonMatches(teamSlug?: string): Promise<MatchView[]> {
  const { matches } = await getSeason()
  return teamSlug ? matches.filter((match) => match.team.slug === teamSlug) : matches
}

/** Teams with matches in the current season, by `teams.sort_order`. */
export async function getSeasonTeams(): Promise<SeasonTeam[]> {
  return (await getSeason()).teams
}

/**
 * Next scheduled match of a team that has not kicked off yet, or null. Matches awaiting their
 * report are never "next".
 */
export async function getNextMatch(teamSlug: string): Promise<MatchView | null> {
  const now = Date.now()
  const matches = await getSeasonMatches(teamSlug)
  return matches.find((match) => isUpcoming(match, now)) ?? null
}

/**
 * Every match of a team this season that is no longer upcoming, newest first, as /zapasy lists
 * them: played, awaiting the report, any other state, or kicked off less than a day ago. The
 * UI gives each its status; only played matches count as results (form, record).
 */
export async function getPastMatches(teamSlug: string): Promise<MatchView[]> {
  return pastMatches(await getSeasonMatches(teamSlug), Date.now())
}

type UpcomingOptions = {
  /** At most this many matches. */
  limit?: number
  /** Only matches kicking off within this many days. */
  withinDays?: number
  /** One team (`teams.slug`) instead of all. */
  teamSlug?: string
}

/**
 * Scheduled matches of active teams that have not kicked off yet, soonest first. Matches
 * awaiting their report („čeká na zápis") are never upcoming.
 */
export async function getUpcoming({ limit, withinDays, teamSlug }: UpcomingOptions = {}): Promise<
  MatchView[]
> {
  const teamSeasons = await loadTeamSeasons()
  const season = currentSeason(teamSeasons)
  if (!season) return []

  const active = new Set(activeTeamSeasons(teamSeasons, season).map((row) => row.teams.slug))
  const now = Date.now()
  const until = withinDays === undefined ? Infinity : now + withinDays * 24 * 60 * 60 * 1000
  const upcoming = (await getSeasonMatches(teamSlug)).filter(
    (match) =>
      active.has(match.team.slug) && isUpcoming(match, now) && match.kickoff.getTime() < until,
  )
  return limit === undefined ? upcoming : upcoming.slice(0, limit)
}

export type HomeTeamMatches = {
  team: MatchTeam & {
    /** False for přípravky: their matches carry no real score. */
    recordsScores: boolean
  }
  /**
   * Scheduled matches that are still featured (not kicked off, or kicked off less than
   * `LIVE_WINDOW_MS` ago), soonest first. The card shows the first one and rolls over to the
   * next; přípravky list the following ones under „Na programu".
   */
  fixtures: MatchView[]
  /** Latest played matches with a score, newest first. */
  results: MatchView[]
}

/** The featured match, two more for „Na programu", and one spare for the rollover. */
const HOME_FIXTURES = 4
const HOME_RESULTS = 2

/**
 * Home page match cards of every active team with a `team_seasons` row in the current season,
 * by `teams.sort_order`: its next matches and last results, in one call (rows are cached).
 */
export async function getHomeMatchData(): Promise<HomeTeamMatches[]> {
  const teamSeasons = await loadTeamSeasons()
  const season = currentSeason(teamSeasons)
  if (!season) return []

  const { matches } = await getSeason()
  const now = Date.now()

  return activeTeamSeasons(teamSeasons, season)
    .sort(
      (a, b) =>
        (a.teams.sort_order ?? Number.MAX_SAFE_INTEGER) -
          (b.teams.sort_order ?? Number.MAX_SAFE_INTEGER) ||
        a.teams.name.localeCompare(b.teams.name, 'cs'),
    )
    .map(({ teams: { slug, name } }) => {
      const own = matches.filter((match) => match.team.slug === slug)
      return {
        team: { slug, name, color: teamColor(slug), recordsScores: recordsScores(slug) },
        fixtures: own
          .filter(
            (match) => match.status === 'scheduled' && isFeatured(match.kickoff.getTime(), now),
          )
          .slice(0, HOME_FIXTURES),
        results: own
          .filter((match) => match.status === 'played' && match.score)
          .reverse()
          .slice(0, HOME_RESULTS),
      }
    })
}

/** PostgREST returns at most 1000 rows; a season has about 70 matches, so this lasts years. */
const SITEMAP_MATCH_LIMIT = 1000

/**
 * Match pages for /sitemap.xml, newest kickoff first: id and the last sync change only. The
 * inner join keeps out matches the detail page could not show either.
 */
export async function getSitemapMatches(): Promise<SitemapMatch[]> {
  const { data, error } = await createClient()
    .from('matches')
    .select('id, updated_at, teams!inner(slug)')
    .order('playing_at', { ascending: false })
    .limit(SITEMAP_MATCH_LIMIT)

  if (error) throw new Error(`Loading matches for the sitemap failed: ${error.message}`)
  return data.map((row) => ({ id: row.id, updatedAt: row.updated_at }))
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const loadMatch = unstable_cache(
  async (id: string) => {
    const { data, error } = await createClient()
      .from('matches')
      .select(DETAIL_SELECT)
      .eq('id', id)
      .maybeSingle()

    if (error) throw new Error(`Loading match "${id}" failed: ${error.message}`)
    if (!data || showsPlayerNames(data.teams.slug)) return data
    return {
      ...data,
      match_events: redactEvents(data.teams.slug, data.match_events),
      match_players: data.match_players.map((player) => ({
        ...player,
        position: null,
        players: null,
      })),
    }
  },
  // v2: lineup rows carry positions since the formation pitch.
  ['match-detail-v2'],
  { revalidate: REVALIDATE_SECONDS, tags: CACHE_TAGS },
)

/** Match by `matches.id` with events and lineups, or null. Non-UUIDs never reach the database. */
export const getMatchDetail = cache(async (id: string): Promise<MatchDetail | null> => {
  if (!UUID.test(id)) return null

  const [row, teamSeasons] = await Promise.all([loadMatch(id), loadTeamSeasons()])
  if (!row) return null

  return toMatchDetail(row, ourFacrTeamId(row, teamSeasons), Date.now())
})
