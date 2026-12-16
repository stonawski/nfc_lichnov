'use client'

import Image from 'next/image'
import { type Ref, useEffect, useRef, useState } from 'react'

import { type Partner, partners } from '@/config/partners'
import { cx } from '@/lib/cx'

/** About 40 px of strip per second. */
const SPEED_PX_PER_S = 40
/** Logo height on desktop; the file's aspect ratio gives the width. */
const LOGO_HEIGHT = 64

function PartnerItem({ partner, duplicate }: { partner: Partner; duplicate: boolean }) {
  const content = partner.logo ? (
    <Image
      src={partner.logo.src}
      alt={partner.name}
      width={Math.round((LOGO_HEIGHT * partner.logo.width) / partner.logo.height)}
      height={LOGO_HEIGHT}
      className="h-11 w-auto mix-blend-multiply grayscale group-hover/partner:grayscale-0 group-focus-visible/partner:grayscale-0 motion-safe:transition-[filter] motion-safe:duration-300 motion-safe:ease-brand md:h-16"
    />
  ) : (
    <span className="text-display-md whitespace-nowrap text-forest">{partner.name}</span>
  )

  return (
    <li className="flex h-11 shrink-0 items-center pr-10 md:h-16 md:pr-16">
      {partner.url ? (
        <a
          href={partner.url}
          target="_blank"
          rel="noopener noreferrer"
          // The loop copy stays clickable with a mouse but out of the tab order.
          tabIndex={duplicate ? -1 : undefined}
          className="group/partner flex items-center"
        >
          {content}
          <span className="sr-only"> (otevře se v novém okně)</span>
        </a>
      ) : (
        <span className="group/partner flex items-center">{content}</span>
      )}
    </li>
  )
}

type PartnerListProps = {
  ref?: Ref<HTMLUListElement>
  /**
   * The copy that only exists for the seamless loop: hidden from screen readers and the tab
   * order, but still clickable (it is on screen half of the time).
   */
  duplicate?: boolean
}

function PartnerList({ ref, duplicate = false }: PartnerListProps) {
  return (
    <ul
      ref={ref}
      aria-label={duplicate ? undefined : 'Partneři klubu'}
      aria-hidden={duplicate || undefined}
      className={cx('flex shrink-0', duplicate && 'motion-reduce:hidden')}
    >
      {partners.map((partner) => (
        <PartnerItem key={partner.name} partner={partner} duplicate={duplicate} />
      ))}
    </ul>
  )
}

/**
 * Partner logos moving right without end: the list is rendered twice and the track moves by
 * one copy per cycle. Hover pauses it; keyboard focus stops it at the start (without the left
 * fade), so the focused logo is in view. Logos are grey until hovered; multiply blends their
 * white backgrounds into paper-2. Under prefers-reduced-motion it is a static row that scrolls
 * sideways. Edge fades in paper-2 (DESIGN.md section 9, exception).
 */
export function PartnerStrip({ className }: { className?: string }) {
  const listRef = useRef<HTMLUListElement>(null)
  const [duration, setDuration] = useState<number | null>(null)

  // One copy's width sets the duration, so the speed stays about the same at any logo size.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const observer = new ResizeObserver(() => setDuration(list.offsetWidth / SPEED_PX_PER_S))
    observer.observe(list)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={cx('group relative', className)}>
      {/* py-1 leaves room for focus outlines, which overflow would clip. */}
      <div className="-my-1 [scrollbar-width:none] overflow-hidden py-1 motion-reduce:overflow-x-auto [&::-webkit-scrollbar]:hidden">
        <div
          className="flex w-max animate-partners group-focus-within:animate-none group-hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={duration ? { animationDuration: `${duration}s` } : undefined}
        >
          <PartnerList ref={listRef} />
          <PartnerList duplicate />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-linear-to-r from-paper-2 to-paper-2/0 group-focus-within:hidden motion-reduce:hidden md:w-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-paper-2 to-paper-2/0 md:w-20"
      />
    </div>
  )
}
