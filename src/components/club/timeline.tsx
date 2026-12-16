import type { ClubMilestone } from '@/content/club'
import { cx } from '@/lib/cx'

/**
 * Vertical timeline: the year in display-lg on the left, a club-green rule, the text on the
 * right. From 768px the rules of all items join into one line; on phones the year sits above
 * its text.
 */
export function Timeline({
  milestones,
  className,
}: {
  milestones: readonly ClubMilestone[]
  className?: string
}) {
  return (
    <ol className={className}>
      {milestones.map((milestone, index) => (
        <li
          key={`${milestone.year}-${milestone.title}`}
          className="grid gap-3 md:grid-cols-[160px_minmax(0,1fr)] md:gap-10"
        >
          <p className="text-display-lg text-forest tabular-nums md:pt-0.5">
            <time dateTime={String(milestone.year)}>{milestone.year}</time>
          </p>
          <div
            className={cx(
              'border-l-4 border-club-green pb-10 pl-5 md:pl-8',
              index === milestones.length - 1 ? 'md:pb-2' : 'md:pb-14',
            )}
          >
            <h3 className="text-display-md text-forest">{milestone.title}</h3>
            {milestone.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 max-w-[60ch]">
                {paragraph}
              </p>
            ))}
          </div>
        </li>
      ))}
    </ol>
  )
}
