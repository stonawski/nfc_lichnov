import { describe, expect, it } from 'vitest'

import { R2_PUBLIC_ORIGIN } from '@/config/media'
import { HEIC_PROBLEM } from '@/lib/admin/article-form'
import {
  CAPTION_MAX,
  type GalleryInput,
  PHOTOS_MAX,
  PHOTO_TYPE_PROBLEM,
  type PhotoRow,
  type StoredPhoto,
  byFileName,
  diffPhotos,
  effectiveCover,
  isCalendarDate,
  isPhotoCandidate,
  moveById,
  moveItem,
  parseGalleryInput,
  photoUploadProblem,
  publishedAtFor,
  toEventDateInput,
  validateGallery,
} from '@/lib/admin/gallery-form'

const ID = '67d05f7c-2226-4698-bf60-63d36edb0a71'
const TEAM_ID = '1b2c3d4e-5f60-4a1b-8c2d-3e4f5a6b7c8d'
const photoId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const photoUrl = (n: number) => `${R2_PUBLIC_ORIGIN}/galleries/${ID}/${photoId(n)}-foto-${n}.webp`
const photo = (n: number, caption = '') => ({ id: photoId(n), url: photoUrl(n), caption })

function gallery(patch: Partial<GalleryInput> = {}): GalleryInput {
  return {
    id: ID,
    title: 'Turnaj přípravek',
    slug: 'turnaj-pripravek',
    description: '',
    eventDate: '',
    teamId: '',
    published: false,
    coverImage: null,
    photos: [],
    ...patch,
  }
}

describe('parseGalleryInput', () => {
  it('accepts the editor payload', () => {
    const input = gallery({ photos: [photo(1, 'Gól')] })
    expect(parseGalleryInput(JSON.parse(JSON.stringify(input)))).toEqual(input)
  })

  it('rejects wrong shapes', () => {
    expect(parseGalleryInput(null)).toBeNull()
    expect(parseGalleryInput({ ...gallery(), title: 3 })).toBeNull()
    expect(parseGalleryInput({ ...gallery(), published: 'ano' })).toBeNull()
    expect(parseGalleryInput({ ...gallery(), coverImage: 1 })).toBeNull()
    expect(parseGalleryInput({ ...gallery(), photos: {} })).toBeNull()
    expect(parseGalleryInput({ ...gallery(), photos: [{ id: photoId(1), url: 'x' }] })).toBeNull()
  })
})

describe('validateGallery', () => {
  it('maps the form to columns and numbers the photos in order', () => {
    const result = validateGallery(
      gallery({
        title: '  Turnaj přípravek ',
        description: 'Řádek\r\n\r\nDruhý ',
        eventDate: '2026-10-12',
        teamId: TEAM_ID,
        published: true,
        coverImage: photoUrl(2),
        photos: [photo(2, '  Gól  na 1:0 '), photo(1)],
      }),
    )
    expect(result).toEqual({
      ok: true,
      row: {
        title: 'Turnaj přípravek',
        slug: 'turnaj-pripravek',
        description: 'Řádek\n\nDruhý',
        event_date: '2026-10-12',
        team_id: TEAM_ID,
        cover_image: photoUrl(2),
        published: true,
      },
      photos: [
        { id: photoId(2), image_url: photoUrl(2), caption: 'Gól na 1:0', sort_order: 0 },
        { id: photoId(1), image_url: photoUrl(1), caption: null, sort_order: 1 },
      ],
    })
  })

  it('stores empty optional fields as null', () => {
    const result = validateGallery(gallery())
    expect(result.ok && result.row).toMatchObject({
      description: null,
      event_date: null,
      team_id: null,
      cover_image: null,
    })
  })

  it('requires a title and a valid slug', () => {
    const result = validateGallery(gallery({ title: ' ', slug: 'Turnaj Přípravek' }))
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.title).toBe('Vyplňte název.')
      expect(result.errors.slug).toMatch(/malá písmena/)
    }
    expect(validateGallery(gallery({ slug: '' })).ok).toBe(false)
  })

  it('checks the event date, the team and the description length', () => {
    const result = validateGallery(
      gallery({ eventDate: '2026-02-31', teamId: 'muzi', description: 'x'.repeat(2001) }),
    )
    expect(result.ok ? {} : result.errors).toEqual({
      eventDate: 'Zadejte platné datum.',
      teamId: 'Vyberte tým ze seznamu.',
      description: 'Popis může mít nejvýše 2000 znaků.',
    })
  })

  it('refuses duplicate, malformed or non-https photos', () => {
    for (const photos of [
      [photo(1), photo(1)],
      [{ ...photo(1), id: 'abc' }],
      [{ ...photo(1), url: 'http://example.com/a.jpg' }],
    ]) {
      const result = validateGallery(gallery({ photos }))
      expect(result.ok ? null : result.errors.photos).toMatch(/neplatnou adresu/)
    }
  })

  it('limits captions and the number of photos', () => {
    const long = validateGallery(gallery({ photos: [photo(1, 'x'.repeat(CAPTION_MAX + 1))] }))
    expect(long.ok ? null : long.errors.photos).toMatch(/Popisek/)
    // Whitespace collapses before the length is measured.
    expect(validateGallery(gallery({ photos: [photo(1, `a${' '.repeat(400)}b`)] })).ok).toBe(true)

    const many = Array.from({ length: PHOTOS_MAX + 1 }, (_, index) => photo(index + 1))
    const tooMany = validateGallery(gallery({ photos: many }))
    expect(tooMany.ok ? null : tooMany.errors.photos).toBe('Galerie může mít nejvýše 500 fotek.')
  })

  it('accepts only one of the photos as the cover', () => {
    expect(validateGallery(gallery({ coverImage: photoUrl(1), photos: [photo(1)] })).ok).toBe(true)
    const result = validateGallery(gallery({ coverImage: photoUrl(9), photos: [photo(1)] }))
    expect(result.ok ? null : result.errors.coverImage).toMatch(/jedna z fotek/)
  })

  it('refuses a broken gallery id', () => {
    const result = validateGallery(gallery({ id: 'nova' }))
    expect(result.ok ? null : result.errors.title).toMatch(/neplatné id/)
  })
})

describe('publishedAtFor', () => {
  const now = new Date('2026-12-18T20:00:00Z')

  it('sets the time when a gallery goes public', () => {
    expect(publishedAtFor(true, null, now)).toBe('2026-12-18T20:00:00.000Z')
    expect(publishedAtFor(true, { published: false, publishedAt: null }, now)).toBe(
      '2026-12-18T20:00:00.000Z',
    )
  })

  it('keeps it while the gallery stays public', () => {
    const previous = { published: true, publishedAt: '2026-10-12T20:25:59.998+00:00' }
    expect(publishedAtFor(true, previous, now)).toBe(previous.publishedAt)
  })

  it('clears it when the gallery is hidden', () => {
    expect(publishedAtFor(false, { published: true, publishedAt: '2026-10-12' }, now)).toBeNull()
  })
})

describe('diffPhotos', () => {
  const stored = (n: number, sortOrder: number, caption: string | null = null): StoredPhoto => ({
    id: photoId(n),
    image_url: photoUrl(n),
    caption,
    sort_order: sortOrder,
  })
  const row = (n: number, sortOrder: number, caption: string | null = null): PhotoRow => ({
    id: photoId(n),
    image_url: photoUrl(n),
    caption,
    sort_order: sortOrder,
  })

  it('writes nothing when nothing changed', () => {
    expect(diffPhotos([stored(1, 0), stored(2, 1)], [row(1, 0), row(2, 1)])).toEqual({
      insert: [],
      update: [],
      remove: [],
    })
  })

  it('inserts only new photos when photos are added at the end', () => {
    const changes = diffPhotos([stored(1, 0), stored(2, 1)], [row(1, 0), row(2, 1), row(3, 2)])
    expect(changes).toEqual({ insert: [row(3, 2)], update: [], remove: [] })
  })

  it('updates moved and recaptioned photos and removes dropped ones', () => {
    const changes = diffPhotos(
      [stored(1, 0), stored(2, 1), stored(3, 2), stored(4, 3)],
      [row(3, 0), row(1, 1, 'Nový popisek'), row(2, 2)],
    )
    expect(changes.insert).toEqual([])
    expect(changes.update.map((photo) => [photo.id, photo.sort_order, photo.caption])).toEqual([
      [photoId(3), 0, null],
      [photoId(1), 1, 'Nový popisek'],
      [photoId(2), 2, null],
    ])
    expect(changes.remove).toEqual([photoId(4)])
  })

  it('keeps the stored URL of an existing photo', () => {
    const changes = diffPhotos(
      [stored(1, 0)],
      [{ ...row(1, 0, 'x'), image_url: 'https://example.com/other.jpg' }],
    )
    expect(changes.update[0].image_url).toBe(photoUrl(1))
  })

  it('removes every photo when the form has none', () => {
    expect(diffPhotos([stored(1, 0), stored(2, 1)], []).remove).toEqual([photoId(1), photoId(2)])
  })
})

describe('moveItem and moveById', () => {
  const list = ['a', 'b', 'c', 'd', 'e']

  it('moves an item forwards and backwards', () => {
    expect(moveItem(list, 0, 3)).toEqual(['b', 'c', 'd', 'a', 'e'])
    expect(moveItem(list, 4, 1)).toEqual(['a', 'e', 'b', 'c', 'd'])
    expect(moveItem(list, 2, 2)).toEqual(list)
  })

  it('clamps the target and ignores an unknown source', () => {
    expect(moveItem(list, 1, 99)).toEqual(['a', 'c', 'd', 'e', 'b'])
    expect(moveItem(list, 3, -5)).toEqual(['d', 'a', 'b', 'c', 'e'])
    expect(moveItem(list, 7, 0)).toEqual(list)
    expect(moveItem([], 0, 0)).toEqual([])
  })

  it('does not change the input', () => {
    const copy = [...list]
    moveItem(list, 0, 4)
    expect(list).toEqual(copy)
  })

  it('moves by id one place at a time, stopping at both ends', () => {
    const items = list.map((id) => ({ id }))
    const ids = (moved: { id: string }[]) => moved.map((item) => item.id).join('')
    expect(ids(moveById(items, 'c', -1))).toBe('acbde')
    expect(ids(moveById(items, 'c', 1))).toBe('abdce')
    expect(ids(moveById(items, 'a', -1))).toBe('abcde')
    expect(ids(moveById(items, 'e', 1))).toBe('abcde')
    expect(ids(moveById(items, 'x', 1))).toBe('abcde')
  })
})

describe('event dates', () => {
  it('recognises real calendar days only', () => {
    expect(isCalendarDate('2026-10-12')).toBe(true)
    expect(isCalendarDate('2028-02-29')).toBe(true)
    expect(isCalendarDate('2026-02-29')).toBe(false)
    expect(isCalendarDate('12. 10. 2026')).toBe(false)
  })

  it('turns stored values into the date input value', () => {
    expect(toEventDateInput(null)).toBe('')
    expect(toEventDateInput('2026-10-12')).toBe('2026-10-12')
    // A timestamp shows as its day in Prague: 23:30 UTC is already the next day there.
    expect(toEventDateInput('2026-10-12T23:30:00+00:00')).toBe('2026-10-13')
    expect(toEventDateInput('nesmysl')).toBe('')
  })
})

describe('effectiveCover', () => {
  it('is the chosen photo, else the first one, else none', () => {
    expect(effectiveCover({ coverImage: photoUrl(2), photos: [photo(1), photo(2)] })).toBe(
      photoUrl(2),
    )
    expect(effectiveCover({ coverImage: null, photos: [photo(1), photo(2)] })).toBe(photoUrl(1))
    expect(effectiveCover({ coverImage: null, photos: [] })).toBeNull()
  })
})

describe('photoUploadProblem', () => {
  it('accepts the image types of media-upload-url up to 12 MB', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp', 'image/avif']) {
      expect(photoUploadProblem({ type, size: 1024 })).toBeNull()
    }
    expect(photoUploadProblem({ type: 'image/webp', size: 12 * 1024 * 1024 })).toBeNull()
  })

  it('refuses videos, other files, empty and oversized photos', () => {
    expect(photoUploadProblem({ type: 'video/mp4', size: 1024 })).toBe(PHOTO_TYPE_PROBLEM)
    expect(PHOTO_TYPE_PROBLEM).toMatch(/jen fotka.*AVIF/)
    expect(photoUploadProblem({ type: 'image/jpeg', size: 0 })).toBe('Soubor je prázdný.')
    expect(photoUploadProblem({ type: 'image/jpeg', size: 12 * 1024 * 1024 + 1 })).toMatch(/12 MB/)
  })

  it('explains HEIC from an iPhone', () => {
    expect(photoUploadProblem({ type: 'image/heic', size: 1024 })).toBe(HEIC_PROBLEM)
    expect(photoUploadProblem({ type: '', size: 1024, name: 'IMG_0001.HEIC' })).toBe(HEIC_PROBLEM)
  })
})

describe('isPhotoCandidate', () => {
  it('tries every image and HEIC without a type, refuses the rest at once', () => {
    expect(isPhotoCandidate({ type: 'image/jpeg', name: 'a.jpg' })).toBe(true)
    expect(isPhotoCandidate({ type: 'image/heic', name: 'a.heic' })).toBe(true)
    expect(isPhotoCandidate({ type: '', name: 'IMG_0001.HEIC' })).toBe(true)
    expect(isPhotoCandidate({ type: 'video/quicktime', name: 'IMG_0002.MOV' })).toBe(false)
    expect(isPhotoCandidate({ type: '', name: 'zapis.pdf' })).toBe(false)
  })
})

describe('byFileName', () => {
  it('sorts camera numbering naturally', () => {
    const names = ['IMG_10.jpg', 'img_2.jpg', 'IMG_1.jpg', 'Čtvrtfinále.jpg', 'Branka.jpg']
    expect(byFileName(names.map((name) => ({ name }))).map((file) => file.name)).toEqual([
      'Branka.jpg',
      'Čtvrtfinále.jpg',
      'IMG_1.jpg',
      'img_2.jpg',
      'IMG_10.jpg',
    ])
  })
})
