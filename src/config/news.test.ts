import { describe, expect, it } from 'vitest'

import { DEFAULT_NEWS_CATEGORY, newsCategoryLabel } from '@/config/news'

describe('newsCategoryLabel', () => {
  it('keeps the categories stored today', () => {
    expect(newsCategoryLabel('Muži')).toBe('Muži')
    expect(newsCategoryLabel('Mládež')).toBe('Mládež')
  })

  it('normalises other spellings of known categories', () => {
    expect(newsCategoryLabel(' mladez ')).toBe('Mládež')
    expect(newsCategoryLabel('MUŽI')).toBe('Muži')
    expect(newsCategoryLabel('zapasy')).toBe('Zápasy')
  })

  it('shows unknown categories as written', () => {
    expect(newsCategoryLabel(' Ples ')).toBe('Ples')
  })

  it('falls back for posts without a category', () => {
    expect(newsCategoryLabel(null)).toBe(DEFAULT_NEWS_CATEGORY)
    expect(newsCategoryLabel('  ')).toBe(DEFAULT_NEWS_CATEGORY)
  })
})
