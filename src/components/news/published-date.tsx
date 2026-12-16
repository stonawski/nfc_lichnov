import { formatLongDate } from '@/lib/kickoff'

type PublishedDateProps = {
  /** `news.published_at`, a real instant. Nothing is rendered without it. */
  publishedAt: string | null
  className?: string
}

/** "12. října 2026" in Prague time. */
export function PublishedDate({ publishedAt, className }: PublishedDateProps) {
  if (!publishedAt) return null
  return (
    <time dateTime={publishedAt} className={className}>
      {formatLongDate(new Date(publishedAt))}
    </time>
  )
}
