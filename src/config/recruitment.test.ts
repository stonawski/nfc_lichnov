import { describe, expect, it } from 'vitest'

import {
  birthYearRange,
  isAcceptedBirthYear,
  RECRUITMENT_TEAMS,
  recruitmentTeam,
  seasonStartYear,
  suggestTeam,
  recruitmentPhoto,
  youngestFirst,
} from '@/config/recruitment'

const AUTUMN = new Date(2026, 11, 19) // season 2026/27
const SPRING = new Date(2027, 3, 10) // still season 2026/27
const SUMMER = new Date(2027, 6, 1) // season 2027/28 starts on 1 July

function suggested(year: number, now = AUTUMN) {
  return suggestTeam(year, now)?.slug ?? null
}

describe('seasonStartYear', () => {
  it('starts the season on 1 July', () => {
    expect(seasonStartYear(AUTUMN)).toBe(2026)
    expect(seasonStartYear(SPRING)).toBe(2026)
    expect(seasonStartYear(new Date(2027, 5, 30))).toBe(2026)
    expect(seasonStartYear(SUMMER)).toBe(2027)
  })
})

describe('suggestTeam', () => {
  it('maps the FAČR categories of season 2026/27', () => {
    expect(suggested(2023)).toBe('predpripravka')
    expect(suggested(2020)).toBe('predpripravka') // U7
    expect(suggested(2019)).toBe('mladsi-pripravka')
    expect(suggested(2018)).toBe('mladsi-pripravka') // U9
    expect(suggested(2017)).toBe('starsi-pripravka')
    expect(suggested(2016)).toBe('starsi-pripravka') // U11
    expect(suggested(2015)).toBe('starsi-zaci') // no mladší žáci in the club
    expect(suggested(2012)).toBe('starsi-zaci') // U15
    expect(suggested(2011)).toBe('dorost')
    expect(suggested(2008)).toBe('dorost') // U19
  })

  it('suggests nothing for players too old for dorost', () => {
    expect(suggested(2007)).toBeNull()
    expect(suggested(1990)).toBeNull()
  })

  it('keeps the same team for the whole season and moves on in July', () => {
    expect(suggested(2016, SPRING)).toBe('starsi-pripravka')
    expect(suggested(2016, SUMMER)).toBe('starsi-zaci')
  })

  it('ignores a year that is not a whole number', () => {
    expect(suggestTeam(Number.NaN, AUTUMN)).toBeNull()
    expect(suggestTeam(2018.5, AUTUMN)).toBeNull()
  })
})

describe('birthYearRange', () => {
  it('accepts children from 3 to 19 in the current year', () => {
    expect(birthYearRange(AUTUMN)).toEqual({ min: 2007, max: 2023 })
    expect(birthYearRange(SPRING)).toEqual({ min: 2008, max: 2024 })
  })
})

describe('isAcceptedBirthYear', () => {
  it('takes only the years of birthYearRange', () => {
    expect(isAcceptedBirthYear(2023, AUTUMN)).toBe(true)
    expect(isAcceptedBirthYear(2007, AUTUMN)).toBe(true)
    // Before the audit fix these got „Předpřípravka" or „Nevím, poraďte" as a suggestion.
    expect(isAcceptedBirthYear(2024, AUTUMN)).toBe(false)
    expect(isAcceptedBirthYear(2030, AUTUMN)).toBe(false)
    expect(isAcceptedBirthYear(1990, AUTUMN)).toBe(false)
    expect(isAcceptedBirthYear(2018.5, AUTUMN)).toBe(false)
  })
})

describe('youngestFirst', () => {
  it('orders the youth teams from předpřípravka to dorost', () => {
    const home = ['dorost', 'starsi-zaci', 'starsi-pripravka', 'mladsi-pripravka', 'predpripravka']
    expect(youngestFirst(home.map((slug) => ({ slug }))).map((team) => team.slug)).toEqual([
      'predpripravka',
      'mladsi-pripravka',
      'starsi-pripravka',
      'starsi-zaci',
      'dorost',
    ])
  })

  it('keeps unknown teams at the end in their order', () => {
    const teams = [{ slug: 'veterani' }, { slug: 'dorost' }, { slug: 'zeny' }]
    expect(youngestFirst(teams).map((team) => team.slug)).toEqual(['dorost', 'veterani', 'zeny'])
  })
})

describe('recruitmentPhoto', () => {
  it('takes the photo of the youngest youth team that has one', () => {
    const teams = [
      { slug: 'muzi', heroImage: 'https://r2.example/muzi.webp' },
      { slug: 'dorost', heroImage: 'https://r2.example/dorost.webp' },
      { slug: 'starsi-pripravka', heroImage: 'https://r2.example/sp.webp' },
      { slug: 'predpripravka', heroImage: null },
    ]
    expect(recruitmentPhoto(teams)).toBe('https://r2.example/sp.webp')
  })

  it('never takes an adult team and gives null without a youth photo', () => {
    expect(recruitmentPhoto([{ slug: 'muzi', heroImage: 'https://r2.example/muzi.webp' }])).toBe(
      null,
    )
    expect(recruitmentPhoto([{ slug: 'dorost', heroImage: '' }])).toBe(null)
    expect(recruitmentPhoto([])).toBe(null)
  })
})

describe('recruitment teams', () => {
  it('are ordered from the youngest and found by slug', () => {
    const limits = RECRUITMENT_TEAMS.map((team) => team.under)
    expect(limits).toEqual([...limits].sort((a, b) => a - b))
    expect(recruitmentTeam('dorost')?.name).toBe('Dorost')
    expect(recruitmentTeam('muzi')).toBeUndefined()
  })
})
