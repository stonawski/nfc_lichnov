import Image from 'next/image'

import { cx } from '@/lib/cx'

export type BackdropTone = 'light' | 'dark'

const FIELD_PHOTO = '/hero-lichnov-field.webp'

/*
 * Below 1024 px the frame is the full width and up to 480 px high, so on a phone (390 × 480)
 * `object-cover` scales the photo to the frame height and the photo is far wider than the
 * screen: `sizes` is that width, not 100vw, or a 2× screen gets a file 2.6 times too small.
 * The field photo (2.22 : 1) has its own crop for this frame, 1080 × 675 (1.6 : 1), cut from the
 * full photo where `object-position: 66%` shows it, so the framing stays the same up to a 768 px
 * wide window. The file caps what a phone downloads: about 1.4 times upscaled on a 2× screen
 * (was 2.6), around 130 kB instead of 280 kB for a file without upscaling. Team photos come from phones,
 * usually 16 : 9.
 */
const FIELD_PHOTO_BELOW = '/hero-lichnov-field-mobile.webp'
const FIELD_PHOTO_BELOW_SIZES = '(min-width: 1024px) 16px, (min-width: 768px) 100vw, 768px'
const TEAM_PHOTO_BELOW_SIZES = '(min-width: 1024px) 16px, (min-width: 854px) 100vw, 853px'

type BackdropProps = {
  /** light: sand veils (default). dark: brand-900 veils, for article and album detail. */
  tone?: BackdropTone
  /** The team's own photo for the team page; the field photo otherwise. */
  src?: string | null
  /** Team page frame: 82 % wide from 1024 px with the stronger sand veil from the left. */
  team?: boolean
}

/** The only filter photos get (DESIGN.md v2, 5.1). */
const photoClass = 'object-cover object-[66%_center] saturate-82 contrast-92 brightness-108'

function Veils({ tone, team, below }: { tone: BackdropTone; team: boolean; below: boolean }) {
  const x = tone === 'dark' ? 'veil-dark-x' : team ? 'veil-team-x' : 'veil-light-x'
  const y = tone === 'dark' ? 'veil-dark-y' : 'veil-light-y'
  const top = tone === 'dark' ? 'veil-dark-top' : 'veil-light-top'
  return (
    <>
      <div className={cx('absolute inset-0', x)} />
      <div className={cx('absolute inset-0', y)} />
      {below && <div className={cx('absolute inset-0', top)} />}
    </>
  )
}

/**
 * The field photo behind a hero (DESIGN.md v2, 5.1), from 1024 px: top right, 72 % wide (82 % on
 * the team page), min(55svh, 496 px) high, under the floating header. Put it first in a
 * `relative` hero that has moved up under the header (`-mt-21 sm:-mt-22`), and add
 * `PhotoBackdropBelow` after the text block for smaller screens.
 *
 * Layers use `-z-10`. A light hero must not create a stacking context (no `isolate`, z-index,
 * transform or opacity), so the photo below 1024 px can run on behind the content that follows.
 * A dark hero paints its brand-900 surface itself: give it `isolate overflow-hidden bg-brand-900`.
 */
export function PhotoBackdrop({ tone = 'light', src, team = false }: BackdropProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute top-0 right-0 -z-10 hidden h-[min(55svh,496px)] lg:block',
          team ? 'w-[82%]' : 'w-[72%]',
        )}
      >
        <Image
          src={src ?? FIELD_PHOTO}
          alt=""
          fill
          // Below 1024 px this frame is hidden: the smallest file is enough there.
          sizes={team ? '(min-width: 1024px) 82vw, 16px' : '(min-width: 1024px) 72vw, 16px'}
          loading="eager"
          fetchPriority="high"
          className={photoClass}
        />
        <Veils tone={tone} team={team} below={false} />
      </div>
      {tone === 'light' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 hero-glow opacity-45"
        />
      )}
    </>
  )
}

/**
 * Below 1024 px the frame starts under the hero's text block (DESIGN.md v2, 5.1, NÚ-10): place
 * this right after the text, so eyebrow, H1 and lead stand on plain sand. It takes no space; the
 * photo runs min(60svh, 480 px) down behind what follows (cards, the next section), full width,
 * fading in at the top and into the page at the bottom. Content over it needs its own surface.
 */
export function PhotoBackdropBelow({ tone = 'light', src, team = false }: BackdropProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none relative lg:hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[min(60svh,480px)]">
        <Image
          src={src ?? FIELD_PHOTO_BELOW}
          alt=""
          fill
          sizes={src ? TEAM_PHOTO_BELOW_SIZES : FIELD_PHOTO_BELOW_SIZES}
          loading="eager"
          className={photoClass}
        />
        <Veils tone={tone} team={team} below />
      </div>
    </div>
  )
}
