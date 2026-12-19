import { describe, expect, it } from 'vitest'

import { type ArticleInput, parseArticleInput } from '@/lib/admin/article-form'
import { canonicalJson, draftBase, draftKey, readDraft, serializeDraft } from '@/lib/admin/draft'
import { type GalleryInput, parseGalleryInput } from '@/lib/admin/gallery-form'

const ARTICLE_ID = '0b9c6f4e-3f1a-4c55-9d2e-6a1b2c3d4e5f'
const OTHER_ID = '7d4e2a10-5b6c-4f8e-a1b2-c3d4e5f60718'
const NOW = new Date('2026-12-19T13:32:00Z')

const saved: ArticleInput = {
  id: ARTICLE_ID,
  title: 'Derby v Lichnově',
  slug: 'derby-v-lichnove',
  category: 'Muži',
  teamId: '',
  matchId: '',
  excerpt: '',
  content: 'První odstavec.',
  coverImage: null,
  featured: false,
  published: true,
  publishedAt: '2026-12-18T10:00:00.000Z',
  media: [],
}

const edited: ArticleInput = {
  ...saved,
  content: 'První odstavec.\n\nDruhý odstavec, rozepsaný.',
  media: [{ id: OTHER_ID, type: 'image', url: `https://media.example/news/${ARTICLE_ID}/a.webp` }],
}

const emptyNew = (id: string): ArticleInput => ({
  ...saved,
  id,
  title: '',
  slug: '',
  category: '',
  content: '',
  published: false,
  publishedAt: null,
})

describe('draftKey', () => {
  it('keys a draft by kind and id, one shared key for a new one', () => {
    expect(draftKey('clanek', ARTICLE_ID)).toBe(`nfc-admin-koncept:clanek:${ARTICLE_ID}`)
    expect(draftKey('galerie', ARTICLE_ID.toUpperCase())).toBe(
      `nfc-admin-koncept:galerie:${ARTICLE_ID}`,
    )
    expect(draftKey('clanek', null)).toBe('nfc-admin-koncept:clanek:novy')
  })
})

describe('canonicalJson', () => {
  it('ignores key order and undefined values', () => {
    expect(canonicalJson({ b: 1, a: [{ d: 2, c: null }] })).toBe(
      canonicalJson({ a: [{ c: null, d: 2 }], b: 1, e: undefined }),
    )
    expect(canonicalJson({ a: 'x' })).not.toBe(canonicalJson({ a: 'y' }))
  })
})

describe('readDraft', () => {
  const read = (raw: string | null, current = saved, isNew = false) =>
    readDraft(raw, current, parseArticleInput, isNew)

  it('offers an unsaved draft of the same post', () => {
    const draft = read(serializeDraft(edited, saved, NOW))
    expect(draft?.values).toEqual(edited)
    expect(draft?.savedAt).toEqual(NOW)
    expect(draft?.stale).toBe(false)
  })

  it('returns the values in the key order of the loaded form', () => {
    const reordered = Object.fromEntries(Object.entries(edited).reverse())
    const draft = read(serializeDraft(reordered as ArticleInput, saved, NOW))
    expect(Object.keys(draft?.values ?? {})).toEqual(Object.keys(saved))
  })

  it('marks a draft stale when the post was saved differently since', () => {
    const newer = { ...saved, title: 'Derby v Lichnově 2:1' }
    expect(read(serializeDraft(edited, saved, NOW), newer)?.stale).toBe(true)
  })

  it('drops a draft that equals what the page loaded', () => {
    expect(read(serializeDraft(saved, saved, NOW))).toBeNull()
    const reordered = Object.fromEntries(Object.entries(saved).reverse()) as ArticleInput
    expect(read(serializeDraft(reordered, saved, NOW))).toBeNull()
  })

  it('refuses a draft of another post', () => {
    expect(read(serializeDraft({ ...edited, id: OTHER_ID }, saved, NOW))).toBeNull()
  })

  it('keeps the id of a new post, so its uploads stay under news/<id>/', () => {
    const typed = { ...emptyNew(OTHER_ID), title: 'Nový článek', content: 'Text.' }
    const draft = read(serializeDraft(typed, emptyNew(OTHER_ID), NOW), emptyNew(ARTICLE_ID), true)
    expect(draft?.values.id).toBe(OTHER_ID)
    expect(draft?.values.title).toBe('Nový článek')
    expect(draft?.stale).toBe(false)
  })

  it('drops a new post draft with nothing typed or without a uuid', () => {
    const untouched = serializeDraft(emptyNew(OTHER_ID), emptyNew(OTHER_ID), NOW)
    expect(read(untouched, emptyNew(ARTICLE_ID), true)).toBeNull()
    const noUuid = serializeDraft({ ...emptyNew('x'), title: 'A' }, emptyNew('x'), NOW)
    expect(read(noUuid, emptyNew(ARTICLE_ID), true)).toBeNull()
  })

  it('refuses unreadable or malformed storage', () => {
    expect(read(null)).toBeNull()
    expect(read('')).toBeNull()
    expect(read('{not json')).toBeNull()
    expect(read('null')).toBeNull()
    expect(read(JSON.stringify({ version: 2, savedAt: NOW, base: 'x', values: edited }))).toBeNull()
    expect(
      read(JSON.stringify({ version: 1, savedAt: 'nikdy', base: 'x', values: edited })),
    ).toBeNull()
    expect(
      read(
        JSON.stringify({ version: 1, savedAt: NOW, base: 'x', values: { ...edited, media: 'a' } }),
      ),
    ).toBeNull()
  })

  it('works for galleries with photos and captions', () => {
    const gallery: GalleryInput = {
      id: ARTICLE_ID,
      title: 'Derby',
      slug: 'derby',
      description: '',
      eventDate: '2026-10-12',
      teamId: '',
      published: false,
      coverImage: null,
      photos: [],
    }
    const withPhotos: GalleryInput = {
      ...gallery,
      photos: [{ id: OTHER_ID, url: 'https://media.example/a.webp', caption: 'Gól na 2:1' }],
    }
    const draft = readDraft(
      serializeDraft(withPhotos, gallery, NOW),
      gallery,
      parseGalleryInput,
      false,
    )
    expect(draft?.values.photos).toEqual(withPhotos.photos)
  })
})

describe('draftBase', () => {
  it('does not depend on the id or the key order', () => {
    const reordered = Object.fromEntries(Object.entries(saved).reverse()) as ArticleInput
    expect(draftBase({ ...saved, id: OTHER_ID })).toBe(draftBase(saved))
    expect(draftBase(reordered)).toBe(draftBase(saved))
    expect(draftBase({ ...saved, excerpt: 'Jiný perex' })).not.toBe(draftBase(saved))
  })
})
