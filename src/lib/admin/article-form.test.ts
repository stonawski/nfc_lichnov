import { describe, expect, it } from 'vitest'

import { R2_PUBLIC_ORIGIN } from '@/config/media'
import {
  type ArticleInput,
  EXCERPT_MAX,
  FUTURE_PUBLISH_PROBLEM,
  HEIC_PROBLEM,
  IPHONE_PHOTO_HINT,
  MOV_PROBLEM,
  PUBLISH_AHEAD_TOLERANCE_MS,
  SLUG_MAX,
  isHeicFile,
  isSupportedVideoUrl,
  normaliseContent,
  ownedObjectKey,
  parseArticleInput,
  slugify,
  unreferencedObjectKeys,
  uploadProblem,
  validateArticle,
} from '@/lib/admin/article-form'

const ID = '3f2c9a52-6b1e-4d0a-9c7e-1a2b3c4d5e6f'
const OTHER_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d'
const MEDIA_ID = 'b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e'
const NOW = new Date('2026-12-16T19:30:00Z')

function article(patch: Partial<ArticleInput> = {}): ArticleInput {
  return {
    id: ID,
    title: 'Derby v Lichnově',
    slug: 'derby-v-lichnove',
    category: 'Muži',
    teamId: '',
    matchId: '',
    excerpt: '',
    content: '',
    coverImage: null,
    featured: false,
    published: false,
    publishedAt: null,
    media: [],
    ...patch,
  }
}

const upload = (articleId: string, name: string) =>
  `${R2_PUBLIC_ORIGIN}/news/${articleId}/0c9e1f3a-2b4d-4e6f-8a0b-1c2d3e4f5a6b-${name}`

describe('slugify', () => {
  it('removes Czech diacritics from every letter', () => {
    expect(slugify('Příliš žluťoučký kůň úpěl ďábelské ódy')).toBe(
      'prilis-zlutoucky-kun-upel-dabelske-ody',
    )
    expect(slugify('ŘEČ ŠŤASTNÉHO ČLOVĚKA Ů Ý Ň')).toBe('rec-stastneho-cloveka-u-y-n')
  })

  it('turns punctuation, quotes and spaces into single dashes', () => {
    expect(slugify('Lichnov – Hať 2:1 („derby“)')).toBe('lichnov-hat-2-1-derby')
    expect(slugify('  Nábor   dětí!  ')).toBe('nabor-deti')
  })

  it('gives an empty slug for text without letters or digits', () => {
    expect(slugify('')).toBe('')
    expect(slugify(' –!? ')).toBe('')
  })

  it('cuts long titles at a word boundary', () => {
    const slug = slugify('Výroční valná hromada klubu '.repeat(6))
    expect(slug.length).toBeLessThanOrEqual(SLUG_MAX)
    expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    expect(slug.endsWith('-')).toBe(false)
    expect(slugify('abcdefghij', 4)).toBe('abcd')
  })
})

describe('validateArticle', () => {
  it('maps a valid form to news columns', () => {
    const result = validateArticle(
      article({
        title: '  Derby  ',
        excerpt: ' Krátce. ',
        content: 'První odstavec.\r\n\r\nDruhý.\r\n',
        teamId: OTHER_ID,
        featured: true,
      }),
      NOW,
    )
    expect(result).toEqual({
      ok: true,
      row: {
        title: 'Derby',
        slug: 'derby-v-lichnove',
        category: 'Muži',
        team_id: OTHER_ID,
        match_id: null,
        excerpt: 'Krátce.',
        content: 'První odstavec.\n\nDruhý.',
        cover_image: null,
        featured: true,
        published: false,
        published_at: null,
      },
    })
  })

  it('sets the publication time to now on the first publish only', () => {
    const first = validateArticle(article({ published: true }), NOW)
    expect(first.ok && first.row.published_at).toBe(NOW.toISOString())

    const kept = validateArticle(
      article({ published: true, publishedAt: '2026-10-01T08:00:00.000Z' }),
      NOW,
    )
    expect(kept.ok && kept.row.published_at).toBe('2026-10-01T08:00:00.000Z')

    const draft = validateArticle(article({ published: false }), NOW)
    expect(draft.ok && draft.row.published_at).toBeNull()
  })

  it('refuses a published post dated in the future, with a little clock drift allowed', () => {
    const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000).toISOString()

    const future = validateArticle(article({ published: true, publishedAt: at(60) }), NOW)
    expect(future.ok).toBe(false)
    if (!future.ok) expect(future.errors.publishedAt).toBe(FUTURE_PUBLISH_PROBLEM)

    const drift = validateArticle(
      article({ published: true, publishedAt: at(PUBLISH_AHEAD_TOLERANCE_MS / 60_000) }),
      NOW,
    )
    expect(drift.ok).toBe(true)

    // A draft may keep a future date; it is checked again when it is published.
    const draft = validateArticle(article({ published: false, publishedAt: at(60 * 24) }), NOW)
    expect(draft.ok && draft.row.published_at).toBe(at(60 * 24))
  })

  it('requires a title, a valid slug and a category from the list', () => {
    const result = validateArticle(article({ title: ' ', slug: 'Derby V', category: 'Ples' }), NOW)
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(Object.keys(result.errors).sort()).toEqual(['category', 'slug', 'title'])

    const empty = validateArticle(article({ slug: '', category: '' }), NOW)
    expect(!empty.ok && empty.errors).toMatchObject({
      slug: 'Vyplňte adresu článku.',
      category: 'Vyberte kategorii.',
    })
  })

  it('limits the excerpt to 200 characters', () => {
    expect(validateArticle(article({ excerpt: 'a'.repeat(EXCERPT_MAX) }), NOW).ok).toBe(true)
    const long = validateArticle(article({ excerpt: 'a'.repeat(EXCERPT_MAX + 1) }), NOW)
    expect(!long.ok && long.errors.excerpt).toBe('Perex může mít nejvýše 200 znaků.')
  })

  it('rejects ids that are not uuids and URLs that are not https', () => {
    const result = validateArticle(
      article({
        teamId: 'muzi',
        matchId: '42',
        coverImage: 'http://example.com/a.jpg',
        publishedAt: 'včera',
      }),
      NOW,
    )
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual([
      'coverImage',
      'matchId',
      'publishedAt',
      'teamId',
    ])
  })

  it('accepts photos and supported video links only', () => {
    const photo = { id: MEDIA_ID, type: 'image' as const, url: upload(ID, 'a.webp') }
    expect(validateArticle(article({ media: [photo] }), NOW).ok).toBe(true)

    const youtube = { ...photo, type: 'video' as const, url: 'https://youtu.be/dQw4w9WgXcQ' }
    expect(validateArticle(article({ media: [youtube] }), NOW).ok).toBe(true)

    const page = { ...photo, type: 'video' as const, url: 'https://example.com/clanek' }
    expect(validateArticle(article({ media: [page] }), NOW).ok).toBe(false)

    const duplicate = validateArticle(article({ media: [photo, photo] }), NOW)
    expect(!duplicate.ok && duplicate.errors.media).toBeTruthy()
  })
})

describe('parseArticleInput', () => {
  it('accepts the editor payload', () => {
    expect(parseArticleInput(article())).toEqual(article())
  })

  it('refuses anything else', () => {
    expect(parseArticleInput(null)).toBeNull()
    expect(parseArticleInput({ ...article(), title: 5 })).toBeNull()
    expect(parseArticleInput({ ...article(), published: 'true' })).toBeNull()
    expect(
      parseArticleInput({ ...article(), media: [{ id: MEDIA_ID, type: 'pdf', url: 'x' }] }),
    ).toBeNull()
  })
})

describe('normaliseContent', () => {
  it('keeps plain text, normalises line endings and trims', () => {
    expect(normaliseContent('\r\n<b>Ahoj</b>\r\n\r\nDruhý\r')).toBe('<b>Ahoj</b>\n\nDruhý')
  })
})

describe('isSupportedVideoUrl', () => {
  it('accepts YouTube, Vimeo and https MP4 or WebM files', () => {
    expect(isSupportedVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(true)
    expect(isSupportedVideoUrl('https://vimeo.com/123456')).toBe(true)
    expect(isSupportedVideoUrl(upload(ID, 'zapas.mp4'))).toBe(true)
  })

  it('refuses plain pages and http', () => {
    expect(isSupportedVideoUrl('https://www.facebook.com/nfclichnov/videos/1')).toBe(false)
    expect(isSupportedVideoUrl('http://example.com/a.mp4')).toBe(false)
    expect(isSupportedVideoUrl('nic')).toBe(false)
  })
})

describe('R2 cleanup', () => {
  it('owns only files under news/<article id>/ of the club bucket', () => {
    expect(ownedObjectKey(upload(ID, 'a.webp'), ID)).toBe(
      `news/${ID}/0c9e1f3a-2b4d-4e6f-8a0b-1c2d3e4f5a6b-a.webp`,
    )
    expect(ownedObjectKey(upload(OTHER_ID, 'a.webp'), ID)).toBeNull()
    expect(ownedObjectKey(`https://example.com/news/${ID}/a.webp`, ID)).toBeNull()
    expect(ownedObjectKey('https://youtu.be/dQw4w9WgXcQ', ID)).toBeNull()
    expect(ownedObjectKey(null, ID)).toBeNull()
  })

  it('deletes what is no longer referenced, never what is kept', () => {
    const oldCover = upload(ID, 'old.webp')
    const newCover = upload(ID, 'new.webp')
    const photo = upload(ID, 'photo.webp')
    const dropped = upload(ID, 'dropped.webp')
    expect(
      unreferencedObjectKeys(
        ID,
        [oldCover, photo, dropped, dropped, upload(OTHER_ID, 'x.webp'), null],
        [newCover, photo],
      ),
    ).toEqual([ownedObjectKey(oldCover, ID), ownedObjectKey(dropped, ID)])
  })
})

describe('uploadProblem', () => {
  it('follows the limits of the media-upload-url Edge Function', () => {
    expect(uploadProblem({ type: 'image/webp', size: 1000 }, 'cover')).toBeNull()
    expect(uploadProblem({ type: 'video/mp4', size: 1000 }, 'media')).toBeNull()
    expect(uploadProblem({ type: 'video/mp4', size: 1000 }, 'cover')).toMatch(/Titulní fotka/)
    expect(uploadProblem({ type: 'image/gif', size: 1000 }, 'media')).toMatch(/Nahrát jde/)
    expect(uploadProblem({ type: 'image/jpeg', size: 13 * 1024 * 1024 }, 'media')).toMatch(/12 MB/)
    expect(uploadProblem({ type: 'video/webm', size: 101 * 1024 * 1024 }, 'media')).toMatch(
      /100 MB.*YouTube/,
    )
  })

  it('explains iPhone files instead of a bare format list', () => {
    expect(uploadProblem({ type: 'image/heic', size: 1000 }, 'media')).toBe(HEIC_PROBLEM)
    expect(uploadProblem({ type: '', size: 1000, name: 'IMG_0001.HEIC' }, 'cover')).toBe(
      HEIC_PROBLEM,
    )
    expect(uploadProblem({ type: 'video/quicktime', size: 1000 }, 'media')).toBe(MOV_PROBLEM)
    expect(uploadProblem({ type: '', size: 1000, name: 'IMG_0002.MOV' }, 'media')).toBe(MOV_PROBLEM)
    expect(HEIC_PROBLEM).toContain(IPHONE_PHOTO_HINT)
  })
})

describe('isHeicFile', () => {
  it('knows HEIC and HEIF by type or, without a type, by name', () => {
    for (const type of ['image/heic', 'image/heif', 'image/heic-sequence', 'image/HEIF']) {
      expect(isHeicFile({ type })).toBe(true)
    }
    expect(isHeicFile({ type: '', name: 'IMG_0001.heic' })).toBe(true)
    expect(isHeicFile({ type: '', name: 'fotka.HEIF' })).toBe(true)
    expect(isHeicFile({ type: 'image/jpeg', name: 'IMG_0001.jpg' })).toBe(false)
    expect(isHeicFile({ type: '', name: 'heic.jpg' })).toBe(false)
    expect(isHeicFile({ type: '' })).toBe(false)
  })
})
