import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

type MatchCardProps = {
  title: string
  /** Selected team: the dot colour and, for screen readers, the name. */
  team: { name: string; color: string }
  /** Right side of the header, such as the round and competition. */
  aside?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * Home page match card (DESIGN.md section 6): forest with a 1px forest-2 border, header in
 * 13px uppercase with a dot in the team colour.
 */
export function MatchCard({ title, team, aside, className, children }: MatchCardProps) {
  return (
    <article
      className={cx(
        'flex flex-col border border-forest-2 bg-forest p-6 text-paper md:p-8',
        className,
      )}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 className="flex items-center gap-2 text-eyebrow">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-[50%]"
            style={{ backgroundColor: team.color }}
          />
          {title}
          <span className="sr-only">, {team.name}</span>
        </h3>
        {aside && <p className="text-eyebrow leading-normal text-paper/70">{aside}</p>}
      </header>
      {children}
    </article>
  )
}
