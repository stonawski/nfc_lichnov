import type { ClubMilestone } from '@/content/club'
import { cx } from '@/lib/cx'

/**
 * The club's milestones as cards (DESIGN.md v2, 7, Klubové stránky, historie s časovou osou):
 * card, sand-200 border, radius xl (lg below 640 px). The year in the figure style, brand-500
 * (large text), a „Milník" eyebrow under it, the title h3 and the text on the right from 640 px.
 * A brand-500 line on the left joins the cards into one time axis.
 */
export function Timeline({
  milestones,
  className,
}: {
  milestones: readonly ClubMilestone[]
  className?: string
}) {
  return (
    <ol className={cx('relative isolate grid gap-4 lg:gap-6', className)}>
      {/* The axis: runs behind the cards' left edges, visible in the gaps between them. */}
      <span
        aria-hidden="true"
        className="absolute inset-y-6 left-8 -z-10 w-1 rounded-full bg-brand-500 sm:left-12"
      />
      {milestones.map((milestone) => (
        <li
          key={`${milestone.year}-${milestone.title}`}
          className="grid gap-4 rounded-lg border border-sand-200 bg-card p-6 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-8 sm:rounded-xl md:p-8"
        >
          <div>
            <p className="type-figure text-brand-500 tabular-nums">
              <time dateTime={String(milestone.year)}>{milestone.year}</time>
            </p>
            <p className="mt-2 type-eyebrow text-ink-500">Milník</p>
          </div>
          <div>
            <h3 className="type-h3 text-balance text-brand-900">{milestone.title}</h3>
            {milestone.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 max-w-[70ch] type-body text-ink-900">
                {paragraph}
              </p>
            ))}
          </div>
        </li>
      ))}
    </ol>
  )
}
