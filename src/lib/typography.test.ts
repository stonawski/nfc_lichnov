import { describe, expect, it } from 'vitest'

import { bindShortWords } from '@/lib/typography'

describe('bindShortWords', () => {
  it('ties one-letter prepositions and conjunctions to the next word', () => {
    expect(bindShortWords('Muži podlehli 5:3 v Kateřinicích')).toBe(
      'Muži podlehli 5:3 v\u00a0Kateřinicích',
    )
    expect(bindShortWords('Výhra s Bílovcem a K  Mošnovu')).toBe(
      'Výhra s\u00a0Bílovcem a\u00a0K\u00a0Mošnovu',
    )
  })

  it('leaves longer words and letters inside words alone', () => {
    expect(bindShortWords('Turnaj přípravek ve Vražném')).toBe('Turnaj přípravek ve Vražném')
  })
})
