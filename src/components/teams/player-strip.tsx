import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { PlayerCarousel } from '@/components/teams/player-carousel'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { TwoTone } from '@/components/ui/heading'
import { cx } from '@/lib/cx'
import { OUR_CREST } from '@/lib/match-view'
import type { PlayerView } from '@/lib/roster-view'

type StripHeadingProps = {
  titleId: string
  eyebrow: string
  title: string
  accent: string
  lead?: string
  link?: { href: string; label: string }
}

/** The strip's heading on the dark band: eyebrow mint, H2 white with the on-dark-muted line. */
function StripHeading({ titleId, eyebrow, title, accent, lead }: StripHeadingProps) {
  return (
    <>
      <p className="mb-3 type-eyebrow text-mint">{eyebrow}</p>
      <h2 id={titleId} className="type-h2 text-balance">
        <TwoTone title={title} accent={accent} onDark />
      </h2>
      {lead && <p className="mt-4 max-w-[60ch] type-body text-on-dark-muted">{lead}</p>}
    </>
  )
}

function StripLink({ link }: { link: NonNullable<StripHeadingProps['link']> }) {
  return (
    <ButtonLink href={link.href} variant="ghost" size="sm" iconEnd={ArrowRight}>
      {link.label}
    </ButtonLink>
  )
}

type PlayerStripProps = StripHeadingProps & {
  /** Id of the section, the anchor of the team page's section navigation. */
  id?: string
  /** Accessible name of the carousel, such as „Hráči týmu Muži". */
  label: string
  /** The players, or null when the strip shows a state (`state`) instead. */
  players: PlayerView[] | null
  /** Loading, empty or error state on the dark band, shown when `players` is null. */
  state?: ReactNode
  /** The surface of the section under the strip: the crest line sits on it. */
  next: 'white' | 'sand'
}

/**
 * Player strip (DESIGN.md v2, 7, Pás hráčů): a brand-900 band across the full width with a 4 px
 * brand-500 bar on top, the heading and the scrolling player cards, and under it an 8 px brand-900
 * line with the club crest in a 64 px white circle (4 px brand-900 ring) that reaches into the
 * next section. Only for teams that show player names (`showsPlayerNames`, today Muži).
 */
export function PlayerStrip({ id, label, players, state, next, ...heading }: PlayerStripProps) {
  return (
    <section
      id={id}
      aria-labelledby={heading.titleId}
      className="relative z-10 bg-brand-900 text-white md:scroll-mt-16"
    >
      <div aria-hidden="true" className="h-1 bg-brand-500" />

      {players ? (
        <PlayerCarousel
          players={players}
          label={label}
          heading={<StripHeading {...heading} />}
          action={heading.link && <StripLink link={heading.link} />}
        />
      ) : (
        <Container className="pt-12 pb-12 md:pt-16 md:pb-16">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <StripHeading {...heading} />
            </div>
            {heading.link && <StripLink link={heading.link} />}
          </div>
          <div className="mt-8">{state}</div>
        </Container>
      )}

      <div
        aria-hidden="true"
        className={cx('relative h-4', next === 'white' ? 'bg-white' : 'bg-sand-100')}
      >
        <div className="absolute inset-x-0 bottom-0 h-2 bg-brand-900" />
        <div className="absolute bottom-1 left-1/2 flex size-16 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-white p-2 shadow-lg ring-4 ring-brand-900">
          <Image src={OUR_CREST} alt="" width={48} height={48} className="size-12 object-contain" />
        </div>
      </div>
    </section>
  )
}
