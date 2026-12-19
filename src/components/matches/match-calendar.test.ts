import { describe, expect, it } from 'vitest'

import {
  matchCalendar,
  matchCalendarFileName,
  matchCalendarHref,
} from '@/components/matches/match-calendar'
import { club } from '@/config/club'
import { kickoffInstant } from '@/lib/kickoff'

/** No-break space: the postcode and „12. kolo" stay on one line. */
const nbsp = String.fromCharCode(160)

const lichnov = { name: 'NFC Lichnov', logo: null }
const kunin = { name: 'TJ Kunín', logo: null }
const dorost = { slug: 'dorost', name: 'Dorost', color: '' }
const PAGE_URL = 'https://nfclichnov.cz/zapasy/490d5253-f8ff-4768-b2ed-cbe7e10ba631'

/** A Sunday 15:00 kickoff in Lichnov, summer time (CEST, UTC+2). */
const summer = {
  id: '490d5253-f8ff-4768-b2ed-cbe7e10ba631',
  team: dorost,
  home: lichnov,
  away: kunin,
  kickoff: kickoffInstant('2027-04-11T15:00:00+00:00'),
  competition: 'Okresní přebor dorostu',
  round: 12,
  pitch: 'Lichnov',
  isHome: true,
}

/** Content lines with the folding undone. */
function unfolded(calendar: string): string[] {
  return calendar.replace(/\r\n /g, '').split('\r\n')
}

describe('matchCalendar', () => {
  const lines = unfolded(
    matchCalendar(summer, { url: PAGE_URL, now: new Date('2026-12-19T10:00:00Z') }),
  )

  it('starts at the real kickoff instant and lasts two hours', () => {
    expect(lines).toContain('DTSTART:20270411T130000Z')
    expect(lines).toContain('DTEND:20270411T150000Z')
  })

  it('uses winter time in winter (CET, UTC+1)', () => {
    const winter = { ...summer, kickoff: kickoffInstant('2027-03-21T15:00:00+00:00') }
    const winterLines = unfolded(matchCalendar(winter, { url: PAGE_URL, now: new Date() }))
    expect(winterLines).toContain('DTSTART:20270321T140000Z')
  })

  it('names the match like the page title, with the venue and a stable id', () => {
    expect(lines).toContain('SUMMARY:Dorost: NFC Lichnov vs TJ Kunín')
    expect(lines).toContain(`LOCATION:Hřiště NFC Lichnov\\, Lichnov 286\\, 742${nbsp}75 Lichnov`)
    expect(lines).toContain('UID:zapas-490d5253-f8ff-4768-b2ed-cbe7e10ba631@nfclichnov.cz')
    expect(lines).toContain(`URL:${PAGE_URL}`)
  })

  it('describes the competition and how to check the date', () => {
    const description = lines.find((line) => line.startsWith('DESCRIPTION:'))
    expect(description).toBe(
      `DESCRIPTION:Dorost\\, Okresní přebor dorostu\\, 12.${nbsp}kolo.\\nTermíny přebíráme ze svazu jednou denně\\; v den zápasu volejte klub: ${club.phone}.\\n${PAGE_URL}`,
    )
  })

  it('leaves the location out without a pitch', () => {
    const away = { ...summer, pitch: null, isHome: false }
    const awayLines = unfolded(matchCalendar(away, { url: PAGE_URL, now: new Date() }))
    expect(awayLines.some((line) => line.startsWith('LOCATION'))).toBe(false)
  })
})

describe('matchCalendarFileName and matchCalendarHref', () => {
  it('names the file by team and Prague kickoff day', () => {
    expect(matchCalendarFileName(summer)).toBe('nfc-lichnov-dorost-2027-04-11.ics')
    const late = { ...summer, kickoff: kickoffInstant('2027-04-11T23:30:00+00:00') }
    expect(matchCalendarFileName(late)).toBe('nfc-lichnov-dorost-2027-04-11.ics')
  })

  it('points below the match page', () => {
    expect(matchCalendarHref(summer)).toBe('/zapasy/490d5253-f8ff-4768-b2ed-cbe7e10ba631/kalendar')
  })
})
