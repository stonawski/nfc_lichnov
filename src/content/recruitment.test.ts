import { describe, expect, it } from 'vitest'

import { club } from '@/config/club'
import { recruitmentFormHref, recruitmentSteps } from '@/content/recruitment'

const nbsp = String.fromCharCode(160)

describe('recruitment steps', () => {
  it('give the club phone for the coach, never „on the team page"', () => {
    // Youth team pages have no coach contact (audit round 1): the club connects parents.
    const coach = recruitmentSteps[2]
    expect(coach.text).toContain(club.phone.replace(/ /g, nbsp))
    expect(coach.text).not.toMatch(/stránce týmu/)
  })
})

describe('recruitmentFormHref', () => {
  it('points at the form on /nabor', () => {
    expect(recruitmentFormHref).toBe('/nabor#prihlaska')
  })
})
