import { describe, expect, it } from 'vitest'

import {
  DEFAULT_NEWS_CATEGORY,
  NEWS_CATEGORIES,
  groupNewsCategories,
  isNewsCategory,
  newsCategoryLabel,
  newsCategorySlug,
  toNewsCategory,
} from '@/config/news'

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

describe('newsCategorySlug', () => {
  it('gives one ASCII slug per category, whatever the spelling', () => {
    expect(newsCategorySlug('Mládež')).toBe('mladez')
    expect(newsCategorySlug(' MLÁDEŽ ')).toBe('mladez')
    expect(newsCategorySlug('Muži')).toBe('muzi')
  })

  it('turns spaces and punctuation into single dashes', () => {
    expect(newsCategorySlug('Ples 2027')).toBe('ples-2027')
    expect(newsCategorySlug('  Zápasy / turnaje! ')).toBe('zapasy-turnaje')
  })

  it('is null for posts without a usable category', () => {
    expect(newsCategorySlug(null)).toBeNull()
    expect(newsCategorySlug('   ')).toBeNull()
    expect(newsCategorySlug('???')).toBeNull()
  })
})

describe('groupNewsCategories', () => {
  it('merges spellings of one category and sorts by label', () => {
    expect(groupNewsCategories(['Muži', 'mladez', null, 'Mládež', 'Muži', '  '])).toEqual([
      { slug: 'mladez', label: 'Mládež', values: ['mladez', 'Mládež'] },
      { slug: 'muzi', label: 'Muži', values: ['Muži'] },
    ])
  })

  it('keeps unknown categories as written', () => {
    expect(groupNewsCategories(['Ples 2027'])).toEqual([
      { slug: 'ples-2027', label: 'Ples 2027', values: ['Ples 2027'] },
    ])
  })

  it('is empty without categories', () => {
    expect(groupNewsCategories([null, ''])).toEqual([])
  })
})

describe('NEWS_CATEGORIES', () => {
  it('is the fixed list of the admin, in order', () => {
    expect(NEWS_CATEGORIES).toEqual([
      'Muži',
      'Mládež',
      'Klub',
      'Zápasy',
      'Turnaje',
      'Akce',
      'Rozhovory',
    ])
  })

  it('labels each category as itself', () => {
    for (const category of NEWS_CATEGORIES) expect(newsCategoryLabel(category)).toBe(category)
  })
})

describe('toNewsCategory', () => {
  it('maps stored free text to an option of the select', () => {
    expect(toNewsCategory('Muži')).toBe('Muži')
    expect(toNewsCategory(' mladez ')).toBe('Mládež')
    expect(toNewsCategory('MUŽI')).toBe('Muži')
    expect(toNewsCategory('zapasy')).toBe('Zápasy')
    expect(toNewsCategory('akce')).toBe('Akce')
  })

  it('is null for empty values and text outside the list', () => {
    expect(toNewsCategory(null)).toBeNull()
    expect(toNewsCategory('  ')).toBeNull()
    expect(toNewsCategory('Ples 2027')).toBeNull()
  })
})

describe('isNewsCategory', () => {
  it('accepts only the exact labels', () => {
    expect(isNewsCategory('Mládež')).toBe(true)
    expect(isNewsCategory('mladez')).toBe(false)
    expect(isNewsCategory('Aktuality')).toBe(false)
  })
})
