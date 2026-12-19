import { describe, expect, it } from 'vitest'

import {
  formatEventDate,
  galleryCover,
  galleryPreviews,
  galleryHref,
  galleryMetaLine,
  galleryPageTitle,
  isClubGalleryMedia,
  lightboxSlides,
  parsePhotoHash,
  photoCount,
  photoCounter,
  photoHash,
  pickRelatedGalleries,
  stepIndex,
  swipeAction,
} from '@/lib/gallery-view'

describe('galleryHref', () => {
  it('encodes the slug', () => {
    expect(galleryHref({ slug: 'areal' })).toBe('/galerie/areal')
    expect(galleryHref({ slug: 'turnaj 2026' })).toBe('/galerie/turnaj%202026')
  })
})

describe('galleryPageTitle', () => {
  it('names the album as a gallery, so „Týmy" is not the Týmy page', () => {
    expect(galleryPageTitle('Týmy')).toBe('Fotogalerie: Týmy')
    expect(galleryPageTitle(' Areál ')).toBe('Fotogalerie: Areál')
  })
})

describe('photoCount', () => {
  it('uses the Czech plural', () => {
    expect(photoCount(1)).toBe('1 fotka')
    expect(photoCount(2)).toBe('2 fotky')
    expect(photoCount(4)).toBe('4 fotky')
    expect(photoCount(5)).toBe('5 fotek')
    expect(photoCount(0)).toBe('0 fotek')
    expect(photoCount(22)).toBe('22 fotek')
  })
})

describe('formatEventDate', () => {
  it('prints a calendar date as that day', () => {
    expect(formatEventDate('2026-10-12')).toBe('12. října 2026')
    expect(formatEventDate('2027-01-01')).toBe('1. ledna 2027')
  })

  it('prints a timestamp as its day in Prague', () => {
    expect(formatEventDate('2026-10-11T23:30:00+00:00')).toBe('12. října 2026')
  })

  it('gives null without a usable date', () => {
    expect(formatEventDate(null)).toBeNull()
    expect(formatEventDate('')).toBeNull()
    expect(formatEventDate('soon')).toBeNull()
  })
})

describe('galleryMetaLine', () => {
  it('joins the date and the count', () => {
    expect(galleryMetaLine('2026-10-12', 10)).toBe('12. října 2026 · 10 fotek')
  })

  it('shows only the count without an event date', () => {
    expect(galleryMetaLine(null, 4)).toBe('4 fotky')
  })
})

describe('galleryPreviews', () => {
  it('puts the cover first, then the album photos, each once and at most three', () => {
    expect(galleryPreviews('c.webp', ['a.webp', 'b.webp', 'd.webp'])).toEqual([
      'c.webp',
      'a.webp',
      'b.webp',
    ])
    expect(galleryPreviews('b.webp', ['a.webp', 'b.webp', 'd.webp'])).toEqual([
      'b.webp',
      'a.webp',
      'd.webp',
    ])
  })

  it('starts with the first photo without a cover and skips empty values', () => {
    expect(galleryPreviews(null, ['a.webp', ' ', null, 'b.webp'])).toEqual(['a.webp', 'b.webp'])
    expect(galleryPreviews('  ', [])).toEqual([])
  })
})

describe('galleryCover', () => {
  it('prefers the cover, then the first photo', () => {
    expect(galleryCover('a.webp', 'b.webp')).toBe('a.webp')
    expect(galleryCover(null, 'b.webp')).toBe('b.webp')
    expect(galleryCover('  ', 'b.webp')).toBe('b.webp')
    expect(galleryCover(null, null)).toBeNull()
  })
})

describe('isClubGalleryMedia', () => {
  it('accepts only the galleries folder of the club bucket', () => {
    expect(
      isClubGalleryMedia('https://pub-949c68a2607745a18d42898477705fc3.r2.dev/galleries/a/b.webp'),
    ).toBe(true)
    expect(
      isClubGalleryMedia('https://pub-949c68a2607745a18d42898477705fc3.r2.dev/news/a/b.webp'),
    ).toBe(false)
    expect(isClubGalleryMedia('https://example.com/galleries/a/b.webp')).toBe(false)
  })
})

describe('photo hash', () => {
  it('counts photos from 1', () => {
    expect(photoHash(0)).toBe('#foto-1')
    expect(photoHash(9)).toBe('#foto-10')
  })

  it('reads back the index of an existing photo', () => {
    expect(parsePhotoHash('#foto-1', 10)).toBe(0)
    expect(parsePhotoHash('#foto-10', 10)).toBe(9)
    expect(parsePhotoHash(photoHash(3), 10)).toBe(3)
  })

  it('ignores other hashes and photos that do not exist', () => {
    expect(parsePhotoHash('', 10)).toBeNull()
    expect(parsePhotoHash('#obsah', 10)).toBeNull()
    expect(parsePhotoHash('#foto-0', 10)).toBeNull()
    expect(parsePhotoHash('#foto-11', 10)).toBeNull()
    expect(parsePhotoHash('#foto-01', 10)).toBeNull()
    expect(parsePhotoHash('#foto-2x', 10)).toBeNull()
    expect(parsePhotoHash('#foto-1', 0)).toBeNull()
  })
})

describe('photoCounter', () => {
  it('shows the position from 1', () => {
    expect(photoCounter(2, 10)).toBe('3 / 10')
  })
})

describe('stepIndex', () => {
  it('wraps around both ends', () => {
    expect(stepIndex(0, 1, 3)).toBe(1)
    expect(stepIndex(2, 1, 3)).toBe(0)
    expect(stepIndex(0, -1, 3)).toBe(2)
    expect(stepIndex(0, 1, 1)).toBe(0)
  })
})

describe('lightboxSlides', () => {
  it('mounts the current photo and both neighbours, wrapping around', () => {
    expect(lightboxSlides(0, 10, 1)).toEqual([
      { index: 9, slot: -1 },
      { index: 0, slot: 0 },
      { index: 1, slot: 1 },
    ])
  })

  it('mounts the other of two photos once, on the side it comes from', () => {
    expect(lightboxSlides(0, 2, 1)).toEqual([
      { index: 0, slot: 0 },
      { index: 1, slot: 1 },
    ])
    expect(lightboxSlides(1, 2, -1)).toEqual([
      { index: 1, slot: 0 },
      { index: 0, slot: -1 },
    ])
  })

  it('mounts a single photo alone', () => {
    expect(lightboxSlides(0, 1, 1)).toEqual([{ index: 0, slot: 0 }])
  })
})

describe('swipeAction', () => {
  it('pages with horizontal swipes past the threshold', () => {
    expect(swipeAction(-80, 10, 390)).toBe('next')
    expect(swipeAction(80, -10, 390)).toBe('previous')
  })

  it('closes with a swipe down', () => {
    expect(swipeAction(10, 90, 390)).toBe('close')
  })

  it('ignores short moves and swipes up', () => {
    expect(swipeAction(-30, 0, 390)).toBeNull()
    expect(swipeAction(0, 30, 390)).toBeNull()
    expect(swipeAction(0, -200, 390)).toBeNull()
  })

  it('scales the threshold with the width, between 40 and 100 px', () => {
    expect(swipeAction(-45, 0, 200)).toBe('next')
    expect(swipeAction(-90, 0, 1600)).toBeNull()
    expect(swipeAction(-100, 0, 1600)).toBe('next')
  })
})

describe('pickRelatedGalleries', () => {
  const gallery = (id: string, team: string | null) => ({
    id,
    team: team ? { slug: team } : null,
  })
  const all = [
    gallery('a', null),
    gallery('b', 'muzi'),
    gallery('c', 'dorost'),
    gallery('d', 'muzi'),
    gallery('e', null),
  ]

  it('puts the same team first and leaves out the current gallery', () => {
    expect(pickRelatedGalleries(all, all[3], 3).map((g) => g.id)).toEqual(['b', 'a', 'c'])
  })

  it('takes the newest others without a team', () => {
    expect(pickRelatedGalleries(all, all[0], 3).map((g) => g.id)).toEqual(['b', 'c', 'd'])
  })

  it('returns fewer when there are fewer', () => {
    expect(pickRelatedGalleries(all.slice(0, 2), all[0], 3).map((g) => g.id)).toEqual(['b'])
  })
})
