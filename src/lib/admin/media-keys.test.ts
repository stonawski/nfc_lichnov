import { describe, expect, it } from 'vitest'

import { R2_PUBLIC_ORIGIN } from '@/config/media'
import { mediaPrefix, ownedObjectKey, unreferencedObjectKeys } from '@/lib/admin/media-keys'

const GALLERY = '67d05f7c-2226-4698-bf60-63d36edb0a71'
const OTHER = 'f6556936-7cfb-48e0-ae28-3895a1a92101'
const file = (folder: string, id: string, name: string) =>
  `${R2_PUBLIC_ORIGIN}/${folder}/${id}/eb81c94d-49c1-4053-89da-e1c3f1bfea12-${name}`

describe('mediaPrefix', () => {
  it('builds the public folder of a resource', () => {
    expect(mediaPrefix('gallery', GALLERY.toUpperCase())).toBe(
      `${R2_PUBLIC_ORIGIN}/galleries/${GALLERY}/`,
    )
    expect(mediaPrefix('news', OTHER)).toBe(`${R2_PUBLIC_ORIGIN}/news/${OTHER}/`)
  })
})

describe('ownedObjectKey for galleries', () => {
  it('gives the key of a photo uploaded to this gallery', () => {
    expect(ownedObjectKey(file('galleries', GALLERY, 'gol.webp'), 'gallery', GALLERY)).toBe(
      `galleries/${GALLERY}/eb81c94d-49c1-4053-89da-e1c3f1bfea12-gol.webp`,
    )
  })

  it('decodes the URL path', () => {
    expect(
      ownedObjectKey(file('galleries', GALLERY, 'z%C3%A1pas.webp'), 'gallery', GALLERY),
    ).toMatch(/-zápas\.webp$/)
  })

  it('never claims files of another gallery, scope or host', () => {
    expect(ownedObjectKey(file('galleries', OTHER, 'a.webp'), 'gallery', GALLERY)).toBeNull()
    expect(ownedObjectKey(file('news', GALLERY, 'a.webp'), 'gallery', GALLERY)).toBeNull()
    expect(ownedObjectKey(file('galleries', GALLERY, 'a.webp'), 'news', GALLERY)).toBeNull()
    expect(
      ownedObjectKey(`https://example.com/galleries/${GALLERY}/a.webp`, 'gallery', GALLERY),
    ).toBeNull()
    expect(ownedObjectKey(null, 'gallery', GALLERY)).toBeNull()
  })
})

describe('unreferencedObjectKeys for galleries', () => {
  it('lists owned files that are no longer used, once each', () => {
    const kept = file('galleries', GALLERY, 'kept.webp')
    const removed = file('galleries', GALLERY, 'removed.webp')
    const foreign = file('galleries', OTHER, 'foreign.webp')
    expect(
      unreferencedObjectKeys('gallery', GALLERY, [kept, removed, removed, foreign, null], [kept]),
    ).toEqual([`galleries/${GALLERY}/eb81c94d-49c1-4053-89da-e1c3f1bfea12-removed.webp`])
  })

  it('keeps a file that the cover still uses', () => {
    const cover = file('galleries', GALLERY, 'cover.webp')
    expect(unreferencedObjectKeys('gallery', GALLERY, [cover], [null, cover])).toEqual([])
  })
})
