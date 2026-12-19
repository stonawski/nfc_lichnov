import { describe, expect, it } from 'vitest'

import { matchDescription, matchTitle } from '@/components/matches/match-meta'
import {
  isClubGround,
  pitchMapQuery,
  pitchMapUrl,
  venueLine,
} from '@/components/matches/match-text'
import { clubMapUrl, mapSearchUrl } from '@/config/club'
import { kickoffInstant } from '@/lib/kickoff'

/** No-break space: the postcode and „12. kolo" stay on one line. */
const nbsp = String.fromCharCode(160)
const address = `Lichnov 286, 742${nbsp}75 Lichnov`

const lichnov = { name: 'NFC Lichnov', logo: null }
const suchdol = { name: 'TJ Lokomotiva Suchdol n/O', logo: null }

const homeMatch = { pitch: 'Lichnov', isHome: true, home: lichnov }
const awayMatch = { pitch: 'Suchdol', isHome: false, home: suchdol }

describe('venue', () => {
  it('knows our own pitch only for a home match labelled Lichnov', () => {
    expect(isClubGround(homeMatch)).toBe(true)
    expect(isClubGround({ pitch: 'Lichnov', isHome: false })).toBe(false)
    expect(isClubGround({ pitch: 'Kopřivnice - tráva', isHome: true })).toBe(false)
    expect(isClubGround({ pitch: null, isHome: true })).toBe(false)
  })

  it('gives our pitch the full address and keeps other labels', () => {
    expect(venueLine(homeMatch)).toBe(`Hřiště NFC Lichnov, ${address}`)
    expect(venueLine(awayMatch)).toBe('Suchdol')
    expect(venueLine({ pitch: null, isHome: false })).toBeNull()
  })
})

describe('pitchMapQuery and pitchMapUrl', () => {
  it('pins our own pitch', () => {
    expect(pitchMapUrl(homeMatch)).toBe(clubMapUrl)
  })

  it('searches an away pitch together with the host club', () => {
    expect(pitchMapQuery(awayMatch)).toBe('TJ Lokomotiva Suchdol n/O, Suchdol')
    expect(pitchMapUrl(awayMatch)).toBe(mapSearchUrl('TJ Lokomotiva Suchdol n/O, Suchdol'))
  })

  it('drops the surface from the label', () => {
    const derne = { pitch: 'Děrné - tráva', isHome: false, home: { name: 'TJ Děrné', logo: null } }
    expect(pitchMapQuery(derne)).toBe('TJ Děrné, Děrné')
    expect(pitchMapQuery({ ...derne, pitch: 'Kopřivnice - UMT' })).toBe('TJ Děrné, Kopřivnice')
  })

  it('keeps the bare label for a home match on another pitch', () => {
    expect(pitchMapQuery({ pitch: 'Kopřivnice - tráva', isHome: true, home: lichnov })).toBe(
      'Kopřivnice',
    )
  })

  it('has no link without a pitch', () => {
    expect(pitchMapQuery({ pitch: null, isHome: false, home: suchdol })).toBeNull()
    expect(pitchMapUrl({ pitch: null, isHome: true, home: lichnov })).toBeNull()
  })
})

describe('match metadata', () => {
  const muzi = { slug: 'muzi', name: 'Muži', color: '' }
  const dorost = { slug: 'dorost', name: 'Dorost', color: '' }
  const kickoff = kickoffInstant('2027-03-21T15:00:00+00:00')
  const when = 'Neděle 21. března 2027 v 15:00'

  it('leads with the team for everyone but the men', () => {
    expect(matchTitle({ team: muzi, home: lichnov, away: suchdol })).toBe(
      'NFC Lichnov vs TJ Lokomotiva Suchdol n/O',
    )
    expect(matchTitle({ team: dorost, home: lichnov, away: suchdol })).toBe(
      'Dorost: NFC Lichnov vs TJ Lokomotiva Suchdol n/O',
    )
  })

  it('describes team, competition, kickoff and venue', () => {
    const base = { competition: 'Okresní přebor', kickoff }
    expect(
      matchDescription({ ...base, team: dorost, round: 12, pitch: 'Lichnov', isHome: true }),
    ).toBe(
      `Dorost, Okresní přebor, 12.${nbsp}kolo. ${when}, doma na hřišti NFC Lichnov, ${address}.`,
    )
    expect(
      matchDescription({ ...base, team: muzi, round: null, pitch: 'Suchdol', isHome: false }),
    ).toBe(`Muži, Okresní přebor. ${when}, venku na hřišti Suchdol.`)
    expect(matchDescription({ ...base, team: muzi, round: 3, pitch: null, isHome: false })).toBe(
      `Muži, Okresní přebor, 3.${nbsp}kolo. ${when}, venku.`,
    )
  })
})
