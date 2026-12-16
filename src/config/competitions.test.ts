import { describe, expect, it } from 'vitest'

import { decidesDrawsByPenalties, teamCompetitions } from '@/config/competitions'

describe('decidesDrawsByPenalties', () => {
  it('is true for the Muži league (Okresní přebor)', () => {
    expect(decidesDrawsByPenalties(teamCompetitions.muzi.facrCompetitionId)).toBe(true)
  })

  it('is false for youth leagues and unknown competitions', () => {
    expect(decidesDrawsByPenalties(teamCompetitions.dorost.facrCompetitionId)).toBe(false)
    expect(decidesDrawsByPenalties(teamCompetitions['starsi-zaci'].facrCompetitionId)).toBe(false)
    expect(decidesDrawsByPenalties(1)).toBe(false)
  })
})
