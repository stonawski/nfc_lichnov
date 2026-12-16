import { describe, expect, it } from 'vitest'

import { trainingLabel, trainings } from '@/config/trainings'

describe('trainingLabel', () => {
  it('writes the days, times and place', () => {
    expect(trainingLabel('muzi')).toBe('Úterý a čtvrtek 16:30–18:30, Hřiště Lichnov')
    expect(trainingLabel('starsi-zaci')).toBe('Úterý a pátek 16:30–18:30, Hřiště Lichnov')
    expect(trainingLabel('predpripravka')).toBe('Pondělí a středa 16:00–17:00, Hřiště Lichnov')
  })

  it('covers all six teams', () => {
    expect(Object.keys(trainings).sort()).toEqual([
      'dorost',
      'mladsi-pripravka',
      'muzi',
      'predpripravka',
      'starsi-pripravka',
      'starsi-zaci',
    ])
  })

  it('returns null for a team without trainings', () => {
    expect(trainingLabel('veterani')).toBeNull()
  })
})
