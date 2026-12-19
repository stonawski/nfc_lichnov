import { Fragment } from 'react'

import { type ContentSegment, contentParagraphs } from '@/lib/news-view'

/** Link in running text: brand-600 with a 2 px brand-500 underline, brand-900 on hover. */
const linkClass =
  'font-semibold text-brand-600 underline decoration-brand-500 decoration-2 underline-offset-4 wrap-anywhere hover:text-brand-900 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out'

function Segment({ segment }: { segment: ContentSegment }) {
  if (segment.kind === 'text') return segment.text
  return (
    <a href={segment.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {segment.href}
      <span className="sr-only"> (otevře se v novém okně)</span>
    </a>
  )
}

/**
 * Body of a post. `news.content` is plain text (see `contentParagraphs`): React escapes it, so
 * markup in it shows as text and never runs. Paragraphs in the article style, 18 px / 1.7
 * ink-900 (DESIGN.md v2, 3); the 70ch column comes from the page.
 */
export function ArticleBody({ content }: { content: string | null }) {
  const paragraphs = contentParagraphs(content)
  if (paragraphs.length === 0) return null

  return (
    <div className="flex flex-col gap-6 type-article wrap-break-word text-ink-900">
      {paragraphs.map((lines, paragraphIndex) => (
        <p key={paragraphIndex}>
          {lines.map((segments, lineIndex) => (
            <Fragment key={lineIndex}>
              {lineIndex > 0 && <br />}
              {segments.map((segment, segmentIndex) => (
                <Segment key={segmentIndex} segment={segment} />
              ))}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  )
}
