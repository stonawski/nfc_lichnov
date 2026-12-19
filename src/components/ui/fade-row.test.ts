import { describe, expect, it } from 'vitest'

import { fadeClass } from '@/components/ui/fade-row'

describe('fadeClass', () => {
  it('fades the end until the row has moved, then both edges, at the end only the start', () => {
    expect(fadeClass({ start: true, end: false, fits: false })).toBe('scroll-fade-x')
    expect(fadeClass({ start: false, end: false, fits: false })).toBe('scroll-fade-x-both')
    expect(fadeClass({ start: false, end: true, fits: false })).toBe('scroll-fade-x-start')
  })

  it('does not fade a row that fits', () => {
    expect(fadeClass({ start: true, end: true, fits: true })).toBe('')
    expect(fadeClass({ start: true, end: true, fits: false })).toBe('')
  })
})
