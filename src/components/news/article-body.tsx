import { Fragment } from 'react'

import { type ContentSegment, contentParagraphs } from '@/lib/news-view'

const linkClass =
  'font-medium text-forest underline decoration-club-green decoration-2 underline-offset-4 wrap-anywhere hover:decoration-forest'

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
 * markup in it shows as text and never runs. Paragraphs in body 18px / 1.55; the column width
 * comes from the page.
 */
export function ArticleBody({ content }: { content: string | null }) {
  const paragraphs = contentParagraphs(content)
  if (paragraphs.length === 0) return null

  return (
    <div className="flex flex-col gap-5 text-body wrap-break-word">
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
