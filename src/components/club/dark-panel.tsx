import Image from 'next/image'
import type { ReactNode } from 'react'

import { TwoTone } from '@/components/ui/heading'
import { cx } from '@/lib/cx'

type DarkPanelProps = {
  /** Id of the H2, for the section's `aria-labelledby`. */
  id: string
  eyebrow: string
  title: ReactNode
  accent?: ReactNode
  /** One or two sentences under the heading. */
  text?: ReactNode
  /** Buttons (on-dark, ghost) under the text. */
  actions?: ReactNode
  /** Right column from 1024 px, such as contact tiles; below the text on smaller screens. */
  aside?: ReactNode
  className?: string
}

/**
 * Dark panel on a club page (DESIGN.md v2, 7, Klubové stránky): brand-900, radius 2xl (xl below
 * 640 px), a soft brand-500 glow top right as decoration, eyebrow mint, the two-tone H2 in white and
 * on-dark-muted, text on-dark-muted, the actions and an optional right column. Without the right
 * column the field photo fills the right half from 1024 px. It sits inside a light section, or
 * right under the hero, where the hero photo runs on behind it on phones.
 */
export function DarkPanel({
  id,
  eyebrow,
  title,
  accent,
  text,
  actions,
  aside,
  className,
}: DarkPanelProps) {
  return (
    <div
      className={cx(
        'relative isolate grid grid-cols-1 gap-10 overflow-hidden rounded-xl bg-brand-900 px-6 py-10 text-white shadow-lg sm:rounded-2xl sm:px-10 md:py-14 lg:px-14',
        aside != null && 'lg:grid-cols-2 lg:items-center lg:gap-14',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_88%_10%,rgb(0_146_63/0.30),transparent_36%)]"
      />
      {aside == null && (
        // Without a right column the field photo fills the right half from 1024 px, as in the home
        // page's recruitment panel. Decoration only: the text column stops where the photo starts.
        <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 lg:block">
          <Image
            src="/hero-lichnov-field.webp"
            alt=""
            fill
            sizes="620px"
            className="object-cover object-[66%_center] brightness-108 contrast-92 saturate-82"
          />
          <div className="absolute inset-0 bg-linear-to-r from-brand-900 via-brand-900/10 to-brand-900/0" />
        </div>
      )}
      <div className={cx(aside == null && 'lg:max-w-[50%] lg:pr-10')}>
        <p className="mb-3 type-eyebrow text-mint">{eyebrow}</p>
        <h2 id={id} className="type-h2 text-balance">
          <TwoTone title={title} accent={accent} onDark />
        </h2>
        {text && <div className="mt-4 max-w-[56ch] type-body text-on-dark-muted">{text}</div>}
        {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
      </div>
      {aside && <div>{aside}</div>}
    </div>
  )
}
