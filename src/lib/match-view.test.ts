import { describe, expect, it } from 'vitest'

import {
  type DetailRecord,
  type EventRecord,
  type LineupRecord,
  OUR_CREST,
  awaitingReportBefore,
  decidedResult,
  goalLines,
  halftimeFromEvents,
  isUpcoming,
  matchResult,
  matchStatus,
  ourSide,
  pastMatches,
  runningScores,
  selectScores,
  toEventViews,
  toLineups,
  toMatchDetail,
  toMatchView,
} from '@/lib/match-view'

const LICHNOV = 315190
const OPPONENT = 315196
const NOW = Date.parse('2026-12-16T12:00:00Z')
const HOUR = 60 * 60 * 1000

function match(overrides: Partial<DetailRecord> = {}): DetailRecord {
  return {
    id: '1668c06c-6c64-4739-804a-38454943c981',
    season: '2026/2027',
    playing_at: '2026-08-16T16:30:00+00:00',
    home_team_facr_id: LICHNOV,
    home_team_name: 'NFC Lichnov',
    home_team_logo: 'https://media.datastore1.fotbal.cz/media/kluby/a/a_crop.jpg',
    away_team_facr_id: OPPONENT,
    away_team_name: 'TJ Lokomotiva Suchdol n/O',
    away_team_logo: 'https://media.datastore1.fotbal.cz/media/kluby/b/b_crop.jpg',
    facr_competition_id: 72171,
    competition_name: '8. liga',
    round: 3,
    state: 3,
    score_home: 2,
    score_away: 3,
    penalty_score_home: 0,
    penalty_score_away: 0,
    manual_override: false,
    manual_score_home: null,
    manual_score_away: null,
    manual_penalty_score_home: null,
    manual_penalty_score_away: null,
    pitch_name: 'Lichnov',
    referee_name: 'Karel Polák',
    audience_count: 120,
    teams: { slug: 'muzi', name: 'Muži' },
    match_events: [],
    match_players: [],
    ...overrides,
  }
}

function event(overrides: Partial<EventRecord> & Pick<EventRecord, 'event_key'>): EventRecord {
  return {
    event_type: 'goal',
    team_side: 'home',
    player_name: 'Petr Novák',
    opponent_name: null,
    match_minute: 10,
    extra_minute: null,
    ...overrides,
  }
}

describe('matchStatus', () => {
  const kickoff = new Date('2026-12-15T12:00:00Z')
  const after = (hours: number) => kickoff.getTime() + hours * HOUR

  it('maps 3 to played at any time', () => {
    expect(matchStatus(3, kickoff, after(-1))).toBe('played')
    expect(matchStatus(3, kickoff, after(100))).toBe('played')
  })

  it('keeps state 2 scheduled until 24 hours after kickoff', () => {
    expect(matchStatus(2, kickoff, after(-48))).toBe('scheduled')
    expect(matchStatus(2, kickoff, after(2))).toBe('scheduled')
    expect(matchStatus(2, kickoff, after(24))).toBe('scheduled')
  })

  it('marks state 2 as awaiting its report more than 24 hours after kickoff', () => {
    expect(matchStatus(2, kickoff, after(24) + 1)).toBe('awaiting-report')
    expect(matchStatus(2, kickoff, after(24 * 60))).toBe('awaiting-report')
  })

  it('treats state 1 and missing states as unknown', () => {
    expect(matchStatus(1, kickoff, after(100))).toBe('unknown')
    expect(matchStatus(null, kickoff, after(-1))).toBe('unknown')
    expect(matchStatus(0, kickoff, after(-1))).toBe('unknown')
  })
})

describe('awaitingReportBefore', () => {
  /** What the database filter `state = 2 and playing_at < cutoff` selects. */
  const selected = (playingAt: string, now: number) => playingAt < awaitingReportBefore(now)

  it('is the stored wall clock 24 hours before now', () => {
    // 12:00Z is 13:00 in Prague in December; a day earlier, stored as Prague time.
    expect(awaitingReportBefore(NOW)).toBe('2026-12-15T13:00:00.000Z')
  })

  it('selects the same matches as matchStatus, in winter and in summer', () => {
    for (const [playingAt, now] of [
      ['2026-12-15T13:00:00+00:00', NOW],
      ['2026-10-16T16:00:00+00:00', NOW],
      ['2026-12-16T12:00:00+00:00', NOW],
      ['2026-08-15T16:30:00+00:00', Date.parse('2026-08-16T14:30:00Z')],
      ['2026-08-15T16:29:00+00:00', Date.parse('2026-08-16T14:30:00Z')],
    ] as const) {
      const status = toMatchView(match({ state: 2, playing_at: playingAt }), LICHNOV, now).status
      const iso = new Date(Date.parse(playingAt)).toISOString()
      expect(selected(iso, now), playingAt).toBe(status === 'awaiting-report')
    }
  })
})

describe('isUpcoming', () => {
  const at = (playing_at: string, state = 2) =>
    toMatchView(match({ state, playing_at }), LICHNOV, NOW)

  it('accepts a scheduled match that has not kicked off', () => {
    expect(isUpcoming(at('2027-03-21T15:00:00+00:00'), NOW)).toBe(true)
  })

  it('rejects a match that kicked off, even within the 24 hours', () => {
    const justStarted = at('2026-12-16T12:00:00+00:00') // 11:00Z, an hour before NOW
    expect(justStarted.status).toBe('scheduled')
    expect(isUpcoming(justStarted, NOW)).toBe(false)
  })

  it('rejects matches awaiting their report, and played ones', () => {
    expect(isUpcoming(at('2026-10-16T16:00:00+00:00'), NOW)).toBe(false)
    expect(isUpcoming(at('2027-03-21T15:00:00+00:00', 3), NOW)).toBe(false)
  })
})

describe('selectScores', () => {
  it('uses FAČR columns without manual_override', () => {
    const { score, penalties } = selectScores(
      match({ score_home: 2, score_away: 2, penalty_score_home: 2, penalty_score_away: 3 }),
    )
    expect(score).toEqual({ home: 2, away: 2 })
    expect(penalties).toEqual({ home: 2, away: 3 })
  })

  it('uses the manual columns when manual_override is true', () => {
    const { score, penalties } = selectScores(
      match({
        manual_override: true,
        manual_score_home: 3,
        manual_score_away: 0,
        manual_penalty_score_home: 4,
        manual_penalty_score_away: 5,
      }),
    )
    expect(score).toEqual({ home: 3, away: 0 })
    expect(penalties).toEqual({ home: 4, away: 5 })
  })

  it('does not fall back to FAČR when the manual score is incomplete', () => {
    const { score } = selectScores(match({ manual_override: true, manual_score_home: 1 }))
    expect(score).toBeNull()
  })

  it('ignores FAČR scores when manual_override is false even if manual values exist', () => {
    const { score } = selectScores(match({ manual_score_home: 9, manual_score_away: 9 }))
    expect(score).toEqual({ home: 2, away: 3 })
  })

  it('drops the 0:0 shoot-out FAČR writes for every match', () => {
    expect(selectScores(match()).penalties).toBeNull()
  })
})

describe('ourSide', () => {
  it('is home when the home FAČR id is ours', () => {
    expect(ourSide(match(), LICHNOV)).toBe('home')
  })

  it('is away when the home FAČR id is someone else', () => {
    expect(
      ourSide(match({ home_team_facr_id: OPPONENT, away_team_facr_id: LICHNOV }), LICHNOV),
    ).toBe('away')
  })

  it('is away when our id is unknown', () => {
    expect(ourSide(match({ home_team_facr_id: null }), null)).toBe('away')
  })
})

describe('matchResult', () => {
  it('reads the score from our side', () => {
    expect(matchResult({ home: 3, away: 1 }, 'home')).toBe('win')
    expect(matchResult({ home: 3, away: 1 }, 'away')).toBe('loss')
    expect(matchResult({ home: 1, away: 2 }, 'away')).toBe('win')
    expect(matchResult({ home: 2, away: 2 }, 'home')).toBe('draw')
  })

  it('is null without a score', () => {
    expect(matchResult(null, 'home')).toBeNull()
  })
})

describe('decidedResult', () => {
  it('turns a draw into a win or a loss on penalties', () => {
    const draw = { home: 2, away: 2 }
    expect(decidedResult(draw, { home: 5, away: 4 }, 'home')).toEqual({
      result: 'win',
      onPenalties: true,
    })
    expect(decidedResult(draw, { home: 5, away: 4 }, 'away')).toEqual({
      result: 'loss',
      onPenalties: true,
    })
  })

  it('keeps the score result without a decided shoot-out', () => {
    expect(decidedResult({ home: 2, away: 2 }, null, 'home')).toEqual({
      result: 'draw',
      onPenalties: false,
    })
    expect(decidedResult({ home: 2, away: 2 }, { home: 3, away: 3 }, 'home')).toEqual({
      result: 'draw',
      onPenalties: false,
    })
  })

  it('ignores penalties after a match that was not drawn', () => {
    expect(decidedResult({ home: 1, away: 0 }, { home: 2, away: 4 }, 'home')).toEqual({
      result: 'win',
      onPenalties: false,
    })
  })

  it('is null without a score', () => {
    expect(decidedResult(null, { home: 4, away: 3 }, 'home')).toEqual({
      result: null,
      onPenalties: false,
    })
  })
})

describe('halftimeFromEvents', () => {
  const goals = [
    event({ event_key: 'first_half|0|goal|12', team_side: 'away', match_minute: 12 }),
    event({ event_key: 'first_half|1|goal|30', team_side: 'home', match_minute: 30 }),
    event({ event_key: 'second_half|0|goal|70', team_side: 'away', match_minute: 70 }),
    event({ event_key: 'first_half|2|yellow_card|40', event_type: 'yellow_card' }),
  ]

  it('counts first-half goals when the goals add up to the score', () => {
    expect(halftimeFromEvents(goals, { home: 1, away: 2 })).toEqual({ home: 1, away: 1 })
  })

  it('is null when goal events are missing or misattributed', () => {
    expect(halftimeFromEvents(goals, { home: 2, away: 2 })).toBeNull()
  })

  it('is null when a goal has no recognisable half', () => {
    const odd = [event({ event_key: 'extra_time|0|goal|95', match_minute: 95 })]
    expect(halftimeFromEvents(odd, { home: 1, away: 0 })).toBeNull()
  })

  it('is null without a score', () => {
    expect(halftimeFromEvents(goals, null)).toBeNull()
  })
})

describe('toMatchView', () => {
  it('maps a played home match', () => {
    const view = toMatchView(
      match({
        match_events: [
          event({
            event_key: 'second_half|2|goal|80',
            player_name: 'Jan Svoboda',
            match_minute: 80,
          }),
          event({ event_key: 'first_half|0|goal|5', team_side: 'away', match_minute: 5 }),
          event({ event_key: 'first_half|1|goal|20', player_name: 'Petr Novák', match_minute: 20 }),
          event({ event_key: 'second_half|0|goal|50', team_side: 'away', match_minute: 50 }),
          event({ event_key: 'second_half|1|goal|60', team_side: 'away', match_minute: 60 }),
        ],
      }),
      LICHNOV,
      NOW,
    )

    expect(view).toMatchObject({
      team: { slug: 'muzi', name: 'Muži', color: 'var(--team-muzi)' },
      isHome: true,
      status: 'played',
      score: { home: 2, away: 3 },
      halftime: { home: 1, away: 1 },
      penalties: null,
      result: 'loss',
      round: 3,
      competition: 'Okresní přebor Nový Jičín',
      audience: 120,
      scorers: [
        { name: 'Petr Novák', goals: 1 },
        { name: 'Jan Svoboda', goals: 1 },
      ],
    })
    expect(view.home.logo).toBe(OUR_CREST)
    expect(view.away.logo).toContain('media.datastore1.fotbal.cz')
    expect(view.kickoff.toISOString()).toBe('2026-08-16T14:30:00.000Z')
  })

  it('counts scorers of our side when we play away', () => {
    const view = toMatchView(
      match({
        home_team_facr_id: OPPONENT,
        away_team_facr_id: LICHNOV,
        score_home: 1,
        score_away: 2,
        match_events: [
          event({ event_key: 'first_half|0|goal|5', team_side: 'away', player_name: 'Petr Novák' }),
          event({ event_key: 'first_half|1|goal|9', team_side: 'away', player_name: 'Petr Novák' }),
          event({ event_key: 'first_half|2|goal|30', team_side: 'home', player_name: 'Soupeř' }),
        ],
      }),
      LICHNOV,
      NOW,
    )
    expect(view.isHome).toBe(false)
    expect(view.result).toBe('win')
    expect(view.scorers).toEqual([{ name: 'Petr Novák', goals: 2 }])
    expect(view.away.logo).toBe(OUR_CREST)
  })

  it('never shows the 0:0 of a scheduled match as a score', () => {
    const view = toMatchView(
      match({ state: 2, playing_at: '2027-03-21T15:00:00+00:00', score_home: 0, score_away: 0 }),
      LICHNOV,
      NOW,
    )
    expect(view.status).toBe('scheduled')
    expect(view.score).toBeNull()
    expect(view.halftime).toBeNull()
    expect(view.result).toBeNull()
  })

  it('marks a scheduled match more than 24 hours past kickoff as awaiting its report', () => {
    const view = toMatchView(
      match({ state: 2, playing_at: '2026-10-16T16:00:00+00:00', score_home: 0, score_away: 0 }),
      LICHNOV,
      NOW,
    )
    expect(view.status).toBe('awaiting-report')
    expect(view.score).toBeNull()
    expect(view.result).toBeNull()
  })

  it('measures the 24 hours from the Prague kickoff, not the stored wall clock', () => {
    // 13:00 in Prague on 15 Dec is 12:00Z: exactly 24 hours before NOW. Read naively as
    // 13:00Z it would be only 23 hours and the boundary would move by the CET offset.
    const row = match({ state: 2, playing_at: '2026-12-15T13:00:00+00:00' })
    expect(toMatchView(row, LICHNOV, NOW).status).toBe('scheduled')
    expect(toMatchView(row, LICHNOV, NOW + 1).status).toBe('awaiting-report')
  })

  it('keeps state 1 out of the results', () => {
    const view = toMatchView(match({ state: 1, score_home: 0, score_away: 0 }), LICHNOV, NOW)
    expect(view.status).toBe('unknown')
    expect(view.score).toBeNull()
    expect(view.result).toBeNull()
  })

  it('shows no score for přípravky, which play without results', () => {
    const view = toMatchView(
      match({
        teams: { slug: 'starsi-pripravka', name: 'Starší přípravka' },
        facr_competition_id: 72368,
        competition_name: 'Starší přípravky samostatně sk. A',
        score_home: 0,
        score_away: 0,
      }),
      LICHNOV,
      NOW,
    )
    expect(view.status).toBe('played')
    expect(view.score).toBeNull()
    expect(view.result).toBeNull()
    expect(view.competition).toBe('Starší přípravky, sk. A')
  })

  it('counts a drawn match decided on penalties as the federation does', () => {
    const lost = toMatchView(
      match({ score_home: 2, score_away: 2, penalty_score_home: 2, penalty_score_away: 3 }),
      LICHNOV,
      NOW,
    )
    expect(lost.result).toBe('loss')
    expect(lost.onPenalties).toBe(true)
    expect(lost.penalties).toEqual({ home: 2, away: 3 })

    const won = toMatchView(
      match({
        home_team_facr_id: OPPONENT,
        away_team_facr_id: LICHNOV,
        score_home: 1,
        score_away: 1,
        penalty_score_home: 2,
        penalty_score_away: 3,
      }),
      LICHNOV,
      NOW,
    )
    expect(won.result).toBe('win')
    expect(won.onPenalties).toBe(true)
  })

  it('keeps a draw without a shoot-out a draw', () => {
    const view = toMatchView(match({ score_home: 1, score_away: 1 }), LICHNOV, NOW)
    expect(view.result).toBe('draw')
    expect(view.onPenalties).toBe(false)
    expect(view.penalties).toBeNull()
  })

  it('hides scorer names of youth teams', () => {
    const view = toMatchView(
      match({
        teams: { slug: 'dorost', name: 'Dorost' },
        score_home: 1,
        score_away: 0,
        match_events: [event({ event_key: 'first_half|0|goal|5' })],
      }),
      LICHNOV,
      NOW,
    )
    expect(view.score).toEqual({ home: 1, away: 0 })
    expect(view.scorers).toEqual([])
  })

  it('falls back to the FAČR competition name for an unknown competition', () => {
    const view = toMatchView(
      match({ facr_competition_id: 1, competition_name: 'Pohár' }),
      LICHNOV,
      NOW,
    )
    expect(view.competition).toBe('Pohár')
  })

  it('treats an audience of 0 as unknown', () => {
    expect(toMatchView(match({ audience_count: 0 }), LICHNOV, NOW).audience).toBeNull()
  })

  it('keeps referee and audience of a played match', () => {
    const view = toMatchView(match(), LICHNOV, NOW)
    expect(view.referee).toBe('Karel Polák')
    expect(view.audience).toBe(120)
  })

  it('drops draft referee and audience of matches without a closed report', () => {
    for (const state of [1, 2]) {
      const view = toMatchView(match({ state, audience_count: 50 }), LICHNOV, NOW)
      expect(view.status).not.toBe('played')
      expect(view.referee).toBeNull()
      expect(view.audience).toBeNull()
    }
  })
})

describe('pastMatches', () => {
  const at = (hours: number) => new Date(NOW + hours * HOUR)
  const season = [
    { id: 'played', status: 'played' as const, kickoff: at(-200) },
    { id: 'awaiting', status: 'awaiting-report' as const, kickoff: at(-100) },
    { id: 'unknown', status: 'unknown' as const, kickoff: at(-50) },
    { id: 'kicked-off', status: 'scheduled' as const, kickoff: at(-2) },
    { id: 'next', status: 'scheduled' as const, kickoff: at(20) },
    { id: 'later', status: 'scheduled' as const, kickoff: at(200) },
  ]

  it('keeps every match that is not upcoming, newest first', () => {
    expect(pastMatches(season, NOW).map((m) => m.id)).toEqual([
      'kicked-off',
      'unknown',
      'awaiting',
      'played',
    ])
  })

  it('does not change its input', () => {
    pastMatches(season, NOW)
    expect(season[0].id).toBe('played')
  })
})

describe('toEventViews', () => {
  const events = [
    event({
      event_key: 'second_half|0|rotation|46',
      event_type: 'rotation',
      player_name: 'Daniel Stonawski',
      opponent_name: 'Tomáš Stonawski',
      match_minute: 46,
    }),
    event({ event_key: 'first_half|3|goal|45', match_minute: 45, extra_minute: 2 }),
    event({ event_key: 'first_half|0|unknown_type|3', event_type: 'unknown_type' }),
  ]

  it('orders by half and minute, formats stoppage time and drops unknown types', () => {
    const views = toEventViews(events, true)
    expect(views.map((view) => [view.type, view.minute])).toEqual([
      ['goal', '45+2'],
      ['rotation', '46'],
    ])
    expect(views[1]).toMatchObject({ player: 'Daniel Stonawski', replacement: 'Tomáš Stonawski' })
  })

  it('reads minute 0 as no minute', () => {
    const [view] = toEventViews(
      [event({ event_key: 'first_half|0|goal|0', match_minute: 0 })],
      true,
    )
    expect(view.minute).toBeNull()
  })

  it('drops names when they must stay hidden', () => {
    for (const view of toEventViews(events, false)) {
      expect(view.player).toBeNull()
      expect(view.replacement).toBeNull()
    }
  })
})

describe('runningScores', () => {
  const goals = toEventViews(
    [
      event({ event_key: 'first_half|0|goal|18', team_side: 'away', match_minute: 18 }),
      event({ event_key: 'first_half|1|yellow_card|30', event_type: 'yellow_card' }),
      event({ event_key: 'first_half|2|goal|36', match_minute: 36 }),
      event({ event_key: 'second_half|0|goal|74', match_minute: 74 }),
    ],
    true,
  )

  it('gives every goal the score after it, home first', () => {
    const scores = runningScores(goals, { home: 2, away: 1 })
    expect([...scores]).toEqual([
      ['first_half|0|goal|18', { home: 0, away: 1 }],
      ['first_half|2|goal|36', { home: 1, away: 1 }],
      ['second_half|0|goal|74', { home: 2, away: 1 }],
    ])
  })

  it('gives nothing when the goals do not add up to the final score', () => {
    expect(runningScores(goals, { home: 3, away: 1 }).size).toBe(0)
    expect(runningScores(goals, null).size).toBe(0)
  })

  it('gives nothing when a goal has no side', () => {
    const sideless = toEventViews(
      [event({ event_key: 'first_half|0|goal|5', team_side: null, match_minute: 5 })],
      true,
    )
    expect(runningScores(sideless, { home: 1, away: 0 }).size).toBe(0)
  })
})

describe('goalLines', () => {
  const goals = toEventViews(
    [
      event({ event_key: 'first_half|0|goal|17', team_side: 'away', player_name: 'Jan Suda' }),
      event({
        event_key: 'first_half|1|goal|41',
        player_name: 'Dominik Kremzer',
        match_minute: 41,
      }),
      event({ event_key: 'second_half|0|goal|49', player_name: 'Tomáš Pastva', match_minute: 49 }),
      event({
        event_key: 'second_half|1|goal|80',
        player_name: 'Dominik Kremzer',
        match_minute: 80,
      }),
      event({ event_key: 'second_half|2|goal|85', player_name: null, match_minute: 85 }),
      event({ event_key: 'second_half|3|goal|x', player_name: null, match_minute: null }),
    ],
    true,
  )

  it('groups the goals of one side by scorer in order of the first goal', () => {
    expect(goalLines(goals, 'home')).toEqual([
      { player: 'Dominik Kremzer', minutes: ['41', '80'] },
      { player: 'Tomáš Pastva', minutes: ['49'] },
      { player: null, minutes: ['85'] },
      { player: null, minutes: [null] },
    ])
    expect(goalLines(goals, 'away')).toEqual([{ player: 'Jan Suda', minutes: ['10'] }])
  })

  it('keeps hidden names hidden', () => {
    const hidden = toEventViews([event({ event_key: 'first_half|0|goal|12' })], false)
    expect(goalLines(hidden, 'home')).toEqual([{ player: null, minutes: ['10'] }])
  })
})

describe('toMatchDetail', () => {
  const players: LineupRecord[] = [
    {
      id: 'p1',
      team_side: 'home',
      lineup_type: 'starter',
      number: 9,
      position: null,
      captain: true,
      players: { first_name: 'Petr', last_name: 'Novák', position: 'ST' },
    },
  ]
  const draftGoals = Array.from({ length: 3 }, (_, index) =>
    event({ event_key: `first_half|${index}|goal|0`, match_minute: 0 }),
  )

  it('shows events and lineups of a closed report', () => {
    const detail = toMatchDetail(
      match({
        score_home: 1,
        score_away: 0,
        match_events: [event({ event_key: 'first_half|0|goal|5', match_minute: 5 })],
        match_players: players,
      }),
      LICHNOV,
      NOW,
    )
    expect(detail.showsNames).toBe(true)
    expect(detail.events).toHaveLength(1)
    expect(detail.lineups[0].starters[0]).toMatchObject({
      name: 'Petr Novák',
      lastName: 'Novák',
      position: 'ST',
      captain: true,
    })
  })

  it('shows no draft events or lineups for state 1', () => {
    const detail = toMatchDetail(
      match({ state: 1, match_events: draftGoals, match_players: players }),
      LICHNOV,
      NOW,
    )
    expect(detail.status).toBe('unknown')
    expect(detail.events).toEqual([])
    expect(detail.lineups).toEqual([])
  })

  it('shows no draft events for a scheduled match', () => {
    const detail = toMatchDetail(match({ state: 2, match_events: draftGoals }), LICHNOV, NOW)
    expect(detail.events).toEqual([])
  })

  it('shows no goals for přípravky but keeps their anonymous lineup', () => {
    const detail = toMatchDetail(
      match({
        teams: { slug: 'starsi-pripravka', name: 'Starší přípravka' },
        score_home: 0,
        score_away: 0,
        match_events: draftGoals,
        match_players: players,
      }),
      LICHNOV,
      NOW,
    )
    expect(detail.showsNames).toBe(false)
    expect(detail.events).toEqual([])
    expect(detail.lineups[0].starters[0]).toMatchObject({
      name: null,
      lastName: null,
      position: null,
      number: 9,
      captain: true,
    })
  })
})

describe('toLineups', () => {
  const lineup = (
    id: string,
    lineup_type: string,
    number: number,
    captain = false,
    positions: { club?: string | null; facr?: string | null } = {},
  ): LineupRecord => ({
    id,
    team_side: 'home',
    lineup_type,
    number,
    position: positions.facr ?? null,
    captain,
    players: { first_name: 'Hráč', last_name: id, position: positions.club ?? null },
  })

  it('splits starters and substitutes, sorted by number', () => {
    const [home, ...rest] = toLineups(
      [lineup('a', 'substitute', 17), lineup('b', 'starter', 9, true), lineup('c', 'starter', 1)],
      true,
    )
    expect(rest).toEqual([])
    expect(home.side).toBe('home')
    expect(home.starters.map((p) => p.number)).toEqual([1, 9])
    expect(home.starters[1]).toMatchObject({ captain: true, name: 'Hráč b' })
    expect(home.substitutes.map((p) => p.number)).toEqual([17])
  })

  it('drops names when they must stay hidden', () => {
    const [home] = toLineups([lineup('a', 'starter', 1, false, { club: 'GK' })], false)
    expect(home.starters[0]).toMatchObject({ name: null, lastName: null, position: null })
  })

  it("takes the club's position first, then FAČR's goalkeeper mark", () => {
    const [home] = toLineups(
      [
        lineup('a', 'starter', 1, false, { facr: 'goalkeeper' }),
        lineup('b', 'starter', 2, false, { club: 'Pravý obránce', facr: 'goalkeeper' }),
        lineup('c', 'starter', 3, false, { club: 'libero' }),
        lineup('d', 'starter', 4),
      ],
      true,
    )
    expect(home.starters.map((p) => p.position)).toEqual(['GK', 'RB', null, null])
  })
})
