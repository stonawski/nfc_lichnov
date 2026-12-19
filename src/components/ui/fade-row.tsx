'use client'

import type { ReactNode } from 'react'

import { type RailEdges, useRail } from '@/components/ui/use-rail'
import { cx } from '@/lib/cx'

/**
 * Which edge of a scrolling row fades (DESIGN.md v2, 6.1): the end while more follows, the start
 * once the row has moved, both in between, none when everything fits.
 */
export function fadeClass(edges: RailEdges): string {
  if (edges.fits) return ''
  if (edges.start) return edges.end ? '' : 'scroll-fade-x'
  return edges.end ? 'scroll-fade-x-start' : 'scroll-fade-x-both'
}

/**
 * A list that scrolls sideways (touch, mouse drag) without arrows, its edge fades following the
 * scroll position. The server renders the end fade, as before the first measure.
 */
export function FadeRow({ className, children }: { className?: string; children: ReactNode }) {
  const { trackRef, edges, trackProps } = useRail<HTMLUListElement>()
  return (
    <ul ref={trackRef} {...trackProps} className={cx(className, fadeClass(edges))}>
      {children}
    </ul>
  )
}
