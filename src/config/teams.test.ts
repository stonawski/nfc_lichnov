import { describe, expect, it } from 'vitest'

import { isAdultTeam, showsTeamForm, teamCardEyebrow, teamCategory } from './teams'

describe('teamCategory', () => {
  it('calls Muži adults and every other team youth', () => {
    expect(teamCategory('muzi')).toBe('Dospělí')
    expect(teamCategory('dorost')).toBe('Mládež')
    expect(teamCategory('predpripravka')).toBe('Mládež')
    expect(isAdultTeam('muzi')).toBe(true)
  })

  it('treats an unknown team as youth', () => {
    expect(teamCategory('novy-tym')).toBe('Mládež')
  })
})

describe('teamCardEyebrow', () => {
  it('joins the category and the season', () => {
    expect(teamCardEyebrow('muzi', '2026/2027')).toBe('Dospělí · 2026/2027')
    expect(teamCardEyebrow('starsi-zaci', '2026/2027')).toBe('Mládež · 2026/2027')
  })

  it('shows the category alone when the season is unknown', () => {
    expect(teamCardEyebrow('dorost', null)).toBe('Mládež')
  })
})

describe('showsTeamForm', () => {
  it('is only Muži and Dorost', () => {
    expect(showsTeamForm('muzi')).toBe(true)
    expect(showsTeamForm('dorost')).toBe(true)
    expect(showsTeamForm('starsi-zaci')).toBe(false)
    expect(showsTeamForm('mladsi-pripravka')).toBe(false)
  })
})
