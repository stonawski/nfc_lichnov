import { describe, expect, it } from 'vitest'

import type { MatchResult, MatchStatus } from '@/lib/match-view'
import {
  FORM_LABEL,
  type FormEntry,
  formCaption,
  formEntryLabel,
  pointsLabel,
  teamForm,
  teamRecord,
} from '@/lib/team-view'

const match = (
  result: MatchResult | null,
  status: MatchStatus = 'played',
  onPenalties = false,
) => ({
  status,
  result,
  onPenalties,
})

const letters = (form: FormEntry[]) => form.map((entry) => entry.letter)

describe('teamForm', () => {
  it('reads oldest to newest from a newest-first list', () => {
    expect(letters(teamForm([match('win'), match('draw'), match('loss')]))).toEqual(['P', 'R', 'V'])
  })

  it('keeps the newest five', () => {
    const recent = [
      match('win'),
      match('win'),
      match('draw'),
      match('loss'),
      match('win'),
      match('loss'),
    ]
    expect(letters(teamForm(recent))).toEqual(['V', 'P', 'R', 'V', 'V'])
  })

  it('skips matches without a result or not played', () => {
    expect(teamForm([match(null), match('win', 'awaiting-report'), match('draw')])).toEqual([
      { letter: 'R', penalties: false },
    ])
  })

  it('marks results decided on penalties', () => {
    expect(teamForm([match('loss', 'played', true), match('win')])).toEqual([
      { letter: 'V', penalties: false },
      { letter: 'P', penalties: true },
    ])
  })

  it('is empty for teams without scores', () => {
    expect(teamForm([match(null), match(null)])).toEqual([])
  })
})

describe('formEntryLabel', () => {
  it('says when penalties decided the match', () => {
    expect(formEntryLabel({ letter: 'V', penalties: false })).toBe('výhra')
    expect(formEntryLabel({ letter: 'P', penalties: true })).toBe('prohra na penalty')
  })
})

describe('formCaption', () => {
  it('declines the count and says where the oldest match is', () => {
    expect(formCaption(1)).toBe('Poslední zápas')
    expect(formCaption(2)).toBe('Poslední 2 zápasy, zleva nejstarší')
    expect(formCaption(4)).toBe('Poslední 4 zápasy, zleva nejstarší')
    expect(formCaption(5)).toBe('Posledních 5 zápasů, zleva nejstarší')
  })
})

describe('FORM_LABEL', () => {
  it('keys the letters in the order V, R, P', () => {
    expect(Object.entries(FORM_LABEL)).toEqual([
      ['V', 'výhra'],
      ['R', 'remíza'],
      ['P', 'prohra'],
    ])
  })
})

describe('teamRecord', () => {
  it('writes wins, draws and losses', () => {
    expect(teamRecord({ wins: 8, draws: 2, losses: 3 })).toBe('8 / 2 / 3')
  })

  it('is null when a count is missing', () => {
    expect(teamRecord({ wins: 8, draws: null, losses: 3 })).toBeNull()
  })
})

describe('pointsLabel', () => {
  it('declines the noun', () => {
    expect(pointsLabel(1)).toBe('1 bod')
    expect(pointsLabel(3)).toBe('3 body')
    expect(pointsLabel(24)).toBe('24 bodů')
  })

  it('is null without points', () => {
    expect(pointsLabel(null)).toBeNull()
  })
})
