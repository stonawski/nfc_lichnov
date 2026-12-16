import { describe, expect, it } from 'vitest'

import { plural, pluralForm } from '@/lib/plural'

const GOALS = ['gól', 'góly', 'gólů'] as const

describe('plural', () => {
  it('picks the Czech form for the count', () => {
    expect(plural(0, GOALS)).toBe('0 gólů')
    expect(plural(1, GOALS)).toBe('1 gól')
    expect(plural(2, GOALS)).toBe('2 góly')
    expect(plural(4, GOALS)).toBe('4 góly')
    expect(plural(5, GOALS)).toBe('5 gólů')
    expect(plural(22, GOALS)).toBe('22 gólů')
  })

  it('gives the bare form for custom number formatting', () => {
    expect(pluralForm(3, ['divák', 'diváci', 'diváků'])).toBe('diváci')
  })
})
