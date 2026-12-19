import { matchTitle } from '@/components/matches/match-meta'
import { venueLine } from '@/components/matches/match-text'
import { club } from '@/config/club'
import { icsCalendar } from '@/lib/ics'
import { pragueDayKey } from '@/lib/kickoff'
import { type MatchView, matchHref, roundLabel } from '@/lib/match-view'

/*
 * „Přidat do kalendáře" on an upcoming match: the .ics file served by
 * /zapasy/<id>/kalendar (route handler). Generated on the site, no external service.
 */

/** A match takes two hours in the calendar: 90 minutes, half time and stoppage time. */
export const MATCH_DURATION_MS = 2 * 60 * 60 * 1000

const PRODUCT_ID = '-//NFC Lichnov//Web klubu//CS'

type CalendarMatch = Pick<
  MatchView,
  'id' | 'team' | 'home' | 'away' | 'kickoff' | 'competition' | 'round' | 'pitch' | 'isHome'
>

/** Path of the calendar file: „/zapasy/<id>/kalendar". */
export function matchCalendarHref(match: { id: string }): string {
  return `${matchHref(match)}/kalendar`
}

/** File name with team and Prague kickoff day: „nfc-lichnov-muzi-2027-03-21.ics". */
export function matchCalendarFileName(match: Pick<MatchView, 'team' | 'kickoff'>): string {
  const team = match.team.slug.replace(/[^a-z0-9-]/gi, '').toLowerCase()
  return ['nfc-lichnov', team, pragueDayKey(match.kickoff)].filter(Boolean).join('-') + '.ics'
}

/**
 * The match as an iCalendar event: the page title as the summary („Dorost: NFC Lichnov vs TJ
 * Kunín"), the real kickoff instant from `kickoff.ts` in UTC (calendar apps show it in the
 * phone's time zone, so a 15:00 kickoff in Lichnov stays 15:00), two hours long, the venue as
 * on the page (our pitch with its full address) and a note that FAČR dates can change, with the
 * club phone and the page link. `url` is the absolute address of the match page.
 */
export function matchCalendar(match: CalendarMatch, { url, now }: { url: string; now: Date }) {
  const context = [match.team.name, match.competition, roundLabel(match.round)].filter(Boolean)
  return icsCalendar(
    {
      uid: `zapas-${match.id}@nfclichnov.cz`,
      stamp: now,
      start: match.kickoff,
      end: new Date(match.kickoff.getTime() + MATCH_DURATION_MS),
      summary: matchTitle(match),
      location: venueLine(match),
      description: [
        `${context.join(', ')}.`,
        `Termíny přebíráme ze svazu jednou denně; v den zápasu volejte klub: ${club.phone}.`,
        url,
      ].join('\n'),
      url,
    },
    PRODUCT_ID,
  )
}
