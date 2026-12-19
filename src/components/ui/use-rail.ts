'use client'

import {
  type DragEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

/** A mouse drag shorter than this is a click, not a drag. */
const DRAG_THRESHOLD = 4

/** Smooth scrolling, except under `prefers-reduced-motion` (DESIGN.md v2, 8). */
export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

/** Width of one item of the row (its first `li`), the step of the arrow keys. */
export function itemWidth(track: HTMLElement): number {
  return track.querySelector('li')?.getBoundingClientRect().width ?? track.clientWidth
}

export type RailEdges = {
  /** Scrolled to the start: the „previous" arrow is disabled. */
  start: boolean
  /** Scrolled to the end: the „next" arrow is disabled. */
  end: boolean
  /** Every item fits: the arrows hide. */
  fits: boolean
}

type DragState = { pointer: number; x: number; scroll: number; moved: boolean }

/**
 * A horizontal row that scrolls by touch, mouse drag and the 44 px arrows (DESIGN.md v2, 6.1 and
 * 7: player strip, e-shop). It never moves by itself. Spread `trackProps` on the scrolling element
 * and give it `trackRef`; `page(±1)` is the arrows' action and `edges` says which arrow is
 * disabled, or that both hide. A drag that ends on a link does not open it. Snapping
 * (`snap-x`) pauses while the mouse drags.
 */
export function useRail<T extends HTMLElement = HTMLDivElement>() {
  const trackRef = useRef<T>(null)
  const drag = useRef<DragState | null>(null)
  /** The last mouse press moved the row, so the click that follows it is swallowed. */
  const dragged = useRef(false)
  const [edges, setEdges] = useState<RailEdges>({ start: true, end: false, fits: false })

  const measure = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const max = track.scrollWidth - track.clientWidth
    setEdges({ start: track.scrollLeft <= 1, end: track.scrollLeft >= max - 1, fits: max <= 1 })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    // The observer reports the first size right away, so this also takes the first measure.
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => observer.disconnect()
  }, [measure])

  const page = useCallback((direction: -1 | 1) => {
    const track = trackRef.current
    if (!track) return
    // A whole view minus one item, so the last item of this view opens the next one.
    const step = Math.max(itemWidth(track), track.clientWidth - itemWidth(track))
    track.scrollBy({ left: direction * step, behavior: scrollBehavior() })
  }, [])

  // Mouse drag only: touch and pens scroll natively.
  function onPointerDown(event: PointerEvent<T>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    dragged.current = false
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      scroll: event.currentTarget.scrollLeft,
      moved: false,
    }
  }

  function onPointerMove(event: PointerEvent<T>) {
    const state = drag.current
    if (!state || state.pointer !== event.pointerId) return
    const track = event.currentTarget
    const delta = event.clientX - state.x
    if (!state.moved && Math.abs(delta) < DRAG_THRESHOLD) return
    if (!state.moved) {
      state.moved = true
      track.setPointerCapture(event.pointerId)
      track.style.scrollSnapType = 'none'
      track.style.cursor = 'grabbing'
    }
    track.scrollLeft = state.scroll - delta
  }

  function onPointerEnd(event: PointerEvent<T>) {
    const state = drag.current
    if (!state || state.pointer !== event.pointerId) return
    const track = event.currentTarget
    drag.current = null
    if (!state.moved) return
    dragged.current = true
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId)
    track.style.cursor = ''
    // Back to snapping: the row settles on the nearest item.
    track.style.scrollSnapType = ''
  }

  function onClickCapture(event: MouseEvent<T>) {
    if (!dragged.current) return
    dragged.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  // Links and images are draggable by default; the browser's own drag would cancel the scroll.
  function onDragStart(event: DragEvent<T>) {
    event.preventDefault()
  }

  return {
    trackRef,
    edges,
    page,
    trackProps: {
      onScroll: measure,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture,
      onDragStart,
    },
  }
}
