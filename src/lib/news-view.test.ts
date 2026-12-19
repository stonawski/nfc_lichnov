import { describe, expect, it } from 'vitest'

import {
  contentParagraphs,
  facebookShareUrl,
  isClubNewsMedia,
  linkify,
  pageWindow,
  parsePage,
  videoSource,
} from '@/lib/news-view'

describe('pageWindow', () => {
  it('lists every page up to seven', () => {
    expect(pageWindow(1, 1)).toEqual([1])
    expect(pageWindow(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('keeps the first, the last and the neighbours of the current page', () => {
    expect(pageWindow(1, 10)).toEqual([1, 2, 3, 4, 5, 'gap', 10])
    expect(pageWindow(6, 10)).toEqual([1, 'gap', 5, 6, 7, 'gap', 10])
    expect(pageWindow(10, 10)).toEqual([1, 'gap', 6, 7, 8, 9, 10])
  })

  it('shows a single left-out page instead of a gap', () => {
    expect(pageWindow(4, 10)).toEqual([1, 2, 3, 4, 5, 'gap', 10])
    expect(pageWindow(5, 8)).toEqual([1, 'gap', 4, 5, 6, 7, 8])
  })
})

describe('parsePage', () => {
  it('reads positive integers', () => {
    expect(parsePage('2')).toBe(2)
    expect(parsePage(['3', '4'])).toBe(3)
  })

  it('falls back to page 1', () => {
    expect(parsePage(undefined)).toBe(1)
    expect(parsePage('0')).toBe(1)
    expect(parsePage('-2')).toBe(1)
    expect(parsePage('2.5')).toBe(1)
    expect(parsePage('abc')).toBe(1)
    expect(parsePage('99999999999')).toBe(1)
  })
})

describe('contentParagraphs', () => {
  it('splits paragraphs at blank lines and keeps single line breaks', () => {
    expect(contentParagraphs('První odstavec.\nDruhý řádek.\n\n\n  Druhý odstavec.  ')).toEqual([
      [[{ kind: 'text', text: 'První odstavec.' }], [{ kind: 'text', text: 'Druhý řádek.' }]],
      [[{ kind: 'text', text: 'Druhý odstavec.' }]],
    ])
  })

  it('handles Windows line breaks and lines of spaces between paragraphs', () => {
    expect(contentParagraphs('A\r\n \r\nB')).toHaveLength(2)
  })

  it('keeps markup as text', () => {
    expect(contentParagraphs('<script>alert(1)</script> **tučně**')).toEqual([
      [[{ kind: 'text', text: '<script>alert(1)</script> **tučně**' }]],
    ])
  })

  it('is empty without content', () => {
    expect(contentParagraphs(null)).toEqual([])
    expect(contentParagraphs(' \n\n ')).toEqual([])
  })
})

describe('linkify', () => {
  it('links bare URLs and leaves the sentence punctuation outside', () => {
    expect(linkify('Fotky najdete na https://example.cz/galerie.')).toEqual([
      { kind: 'text', text: 'Fotky najdete na ' },
      { kind: 'link', href: 'https://example.cz/galerie' },
      { kind: 'text', text: '.' },
    ])
  })

  it('keeps balanced parentheses and drops a closing one', () => {
    expect(linkify('(viz https://cs.wikipedia.org/wiki/Lichnov_(okres))')).toEqual([
      { kind: 'text', text: '(viz ' },
      { kind: 'link', href: 'https://cs.wikipedia.org/wiki/Lichnov_(okres)' },
      { kind: 'text', text: ')' },
    ])
  })

  it('stops at Czech quotes', () => {
    expect(linkify('„https://example.cz“')).toEqual([
      { kind: 'text', text: '„' },
      { kind: 'link', href: 'https://example.cz' },
      { kind: 'text', text: '“' },
    ])
  })

  it('never links other schemes', () => {
    expect(linkify('javascript:alert(1) a ftp://x.cz')).toEqual([
      { kind: 'text', text: 'javascript:alert(1) a ftp://x.cz' },
    ])
  })
})

describe('videoSource', () => {
  it('embeds YouTube links through youtube-nocookie', () => {
    const expected = {
      kind: 'embed',
      provider: 'YouTube',
      embedUrl: 'https://www.youtube-nocookie.com/embed/bhWY0hiiWQ0?autoplay=1',
      pageUrl: 'https://www.youtube.com/watch?v=bhWY0hiiWQ0',
    }
    expect(videoSource('https://www.youtube.com/watch?v=bhWY0hiiWQ0')).toEqual(expected)
    expect(videoSource('https://youtu.be/bhWY0hiiWQ0')).toEqual(expected)
    expect(videoSource('https://youtube.com/shorts/bhWY0hiiWQ0')).toEqual(expected)
    expect(videoSource('https://m.youtube.com/watch?v=bhWY0hiiWQ0&feature=share')).toEqual(expected)
  })

  it('keeps the start time of a YouTube link', () => {
    expect(videoSource('https://youtu.be/bhWY0hiiWQ0?t=1m30s')).toMatchObject({
      embedUrl: 'https://www.youtube-nocookie.com/embed/bhWY0hiiWQ0?autoplay=1&start=90',
    })
  })

  it('embeds Vimeo links without tracking, with the hash of unlisted videos', () => {
    expect(videoSource('https://vimeo.com/123456789')).toEqual({
      kind: 'embed',
      provider: 'Vimeo',
      embedUrl: 'https://player.vimeo.com/video/123456789?autoplay=1&dnt=1',
      pageUrl: 'https://vimeo.com/123456789',
    })
    expect(videoSource('https://vimeo.com/123456789/abc123def')).toMatchObject({
      embedUrl: 'https://player.vimeo.com/video/123456789?autoplay=1&dnt=1&h=abc123def',
    })
  })

  it('plays MP4 and WebM files directly', () => {
    const src = 'https://pub-949c68a2607745a18d42898477705fc3.r2.dev/news/a/b-goal.mp4'
    expect(videoSource(src)).toEqual({ kind: 'file', src })
  })

  it('links anything else and rejects non-https URLs', () => {
    expect(videoSource('https://www.youtube.com/watch?v=short')).toEqual({
      kind: 'link',
      href: 'https://www.youtube.com/watch?v=short',
    })
    expect(videoSource('http://youtu.be/bhWY0hiiWQ0')).toBeNull()
    expect(videoSource('not a url')).toBeNull()
  })
})

describe('isClubNewsMedia', () => {
  it('accepts only the news folder of the club bucket', () => {
    expect(
      isClubNewsMedia('https://pub-949c68a2607745a18d42898477705fc3.r2.dev/news/x/y.webp'),
    ).toBe(true)
    expect(isClubNewsMedia('https://pub-949c68a2607745a18d42898477705fc3.r2.dev/club/y.webp')).toBe(
      false,
    )
    expect(isClubNewsMedia('https://example.com/news/y.webp')).toBe(false)
  })
})

describe('facebookShareUrl', () => {
  it('encodes the shared URL', () => {
    expect(facebookShareUrl('https://nfclichnov.cz/aktuality/a?b=c')).toBe(
      'https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fnfclichnov.cz%2Faktuality%2Fa%3Fb%3Dc',
    )
  })
})
