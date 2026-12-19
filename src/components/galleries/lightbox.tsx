'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import {
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { flushSync } from 'react-dom'

import { cx } from '@/lib/cx'
import {
  type GalleryPhoto,
  isClubGalleryMedia,
  lightboxSlides,
  photoCounter,
  stepIndex,
  swipeAction,
} from '@/lib/gallery-view'

/** Slide to the next photo: a larger transition (DESIGN.md v2, 8), 420 ms on the brand curve. */
const SLIDE_MS = 420
const SLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
/** Space between neighbouring photos while they slide. */
const SLIDE_GAP_PX = 24
/** A finger moves this far before the photo follows it along one axis. */
const AXIS_LOCK_PX = 8
/** Swiping down fades the photo by up to half over this distance. */
const CLOSE_FADE_PX = 400

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  )
}

/** Pinch-zoomed page: one finger pans the zoomed view, it does not swipe. */
function isZoomed(): boolean {
  return (window.visualViewport?.scale ?? 1) > 1.01
}

type Gesture = { pointerId: number; x: number; y: number; axis: 'x' | 'y' | null }

const AT_REST = { x: 0, y: 0 }

/** Round 44 px controls, white /10, /20 on hover (DESIGN.md v2, 7, Galerie, Lightbox). */
const controlClass =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out'

/** Previous and next: in the row under the photo on phones, beside the photo from 768 px. */
const sideButtonClass = 'md:absolute md:top-1/2 md:-translate-y-1/2'

type LightboxProps = {
  /** Gallery title, the dialog's name. */
  title: string
  photos: GalleryPhoto[]
  /** Photo shown, from 0, or null while closed. */
  index: number | null
  onNavigate: (index: number) => void
  onClose: () => void
  /** The dialog has closed: return focus to the page. */
  onClosed: () => void
}

/**
 * Full-screen photo viewer in a modal dialog (DESIGN.md v2, 7, Galerie, Lightbox): solid
 * brand-950 (even 95 % let the header show through), the photo in its own proportions up to 82vh with
 * radius lg and shadow-lg, „3 / 10" (14 px / 700 white) and the caption below, round previous, next and close buttons. It fades in over 420 ms and out over
 * 200 ms. Arrow keys page, Escape closes; on touch a swipe left or right pages and a swipe down
 * closes. Focus stays in the dialog while it is open, and the page behind it is inert and does
 * not scroll. The neighbouring photos are mounted next to the current one, so they are loaded
 * before they slide in. Under prefers-reduced-motion photos change without sliding.
 */
export function Lightbox({ title, photos, index, onNavigate, onClose, onClosed }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const titleId = useId()
  const reducedMotion = usePrefersReducedMotion()

  /** Finger offset of the photos in px. */
  const [offset, setOffset] = useState(AT_REST)
  /** Running slide towards the next (1) or previous (-1) photo. */
  const [slide, setSlide] = useState<1 | -1 | null>(null)
  /** Whether offset and slide changes animate (snapping back, sliding) or follow at once. */
  const [animate, setAnimate] = useState(false)

  const count = photos.length
  const open = index !== null

  // Every opening starts at rest (state adjusted during render, not in an effect). Closing keeps
  // the photo where it was while the dialog fades out.
  const [wasOpen, setWasOpen] = useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) {
      setOffset(AT_REST)
      setSlide(null)
      setAnimate(false)
    }
  }

  // The photo shown, kept after closing so the fade-out has something to fade.
  const [shown, setShown] = useState(index)
  if (index !== null && index !== shown) setShown(index)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return

    const root = document.documentElement
    const { overflow, paddingRight } = root.style
    // Keep the page from shifting when its scrollbar goes away.
    const scrollbar = window.innerWidth - root.clientWidth
    root.style.overflow = 'hidden'
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`

    if (!dialog.open) dialog.showModal()
    closeRef.current?.focus()

    return () => {
      gesture.current = null
      if (dialog.open) dialog.close()
      root.style.overflow = overflow
      root.style.paddingRight = paddingRight
      onClosed()
    }
  }, [open, onClosed])

  // A slide ends on the photo it moved to. The new photo is already mounted in the slot it
  // slid into, so moving it to the middle and the strip back to rest in the same frame (one
  // synchronous render, without a transition) does not move anything on screen.
  useEffect(() => {
    if (slide === null || index === null) return
    const timer = window.setTimeout(() => {
      flushSync(() => {
        setAnimate(false)
        setSlide(null)
        onNavigate(stepIndex(index, slide, count))
      })
    }, SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [slide, index, count, onNavigate])

  function go(step: 1 | -1) {
    if (index === null || count < 2 || slide !== null) return
    if (reducedMotion) {
      onNavigate(stepIndex(index, step, count))
      return
    }
    setAnimate(true)
    setOffset(AT_REST)
    setSlide(step)
  }

  function snapBack() {
    setAnimate(true)
    setOffset(AT_REST)
  }

  function trapFocus(event: KeyboardEvent) {
    // Also when focus has fallen out of the dialog, onto the inert page.
    const dialog = dialogRef.current
    if (!dialog) return
    const focusable = [...dialog.querySelectorAll<HTMLElement>('button:not([disabled])')]
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return

    const current = document.activeElement
    const inside = focusable.some((element) => element === current)
    if (event.shiftKey && (current === first || !inside)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (current === last || !inside)) {
      event.preventDefault()
      first.focus()
    }
  }

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        go(1)
        break
      case 'ArrowLeft':
        event.preventDefault()
        go(-1)
        break
      case 'Escape':
        // Handled here rather than by the dialog's own cancel, so the URL closes it.
        event.preventDefault()
        onClose()
        break
      case 'Tab':
        trapFocus(event)
        break
    }
  })

  // Keys are read on the document, not the dialog: they keep working when focus falls out of
  // the dialog onto the inert page, such as after a click on the backdrop.
  useEffect(() => {
    if (!open) return
    const listener = (event: KeyboardEvent) => handleKeyDown(event)
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [open])

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' || slide !== null) return
    if (gesture.current) {
      // A second finger: a pinch, not a swipe.
      gesture.current = null
      snapBack()
      return
    }
    gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, axis: null }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start || start.pointerId !== event.pointerId || reducedMotion || isZoomed()) return

    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!start.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < AXIS_LOCK_PX) return
      start.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    }
    setAnimate(false)
    setOffset(start.axis === 'x' ? { x: count > 1 ? dx : 0, y: 0 } : { x: 0, y: Math.max(0, dy) })
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start || start.pointerId !== event.pointerId) return
    gesture.current = null

    const action = isZoomed()
      ? null
      : swipeAction(
          event.clientX - start.x,
          event.clientY - start.y,
          event.currentTarget.clientWidth,
        )
    if (action === 'close') {
      onClose()
    } else if (action && count > 1) {
      go(action === 'next' ? 1 : -1)
    } else {
      snapBack()
    }
  }

  function handlePointerCancel(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.pointerId !== event.pointerId) return
    gesture.current = null
    snapBack()
  }

  const photo = shown === null ? undefined : photos[shown]
  // With two photos the other one waits on the side it is about to come from.
  const side = slide ?? (offset.x > 0 ? -1 : 1)
  const slides = shown === null || !photo ? [] : lightboxSlides(shown, count, side)

  return (
    <dialog
      ref={dialogRef}
      // The title only exists while a photo is shown; the closed dialog points at nothing.
      aria-labelledby={photo ? titleId : undefined}
      // Clicks on the photo or around it keep focus in the dialog.
      tabIndex={-1}
      onCancel={(event) => {
        // Close requests other than Escape (such as the Android back gesture).
        event.preventDefault()
        onClose()
      }}
      onClose={() => {
        // The browser closed the dialog on its own: bring the URL along.
        if (open) onClose()
      }}
      className={cx(
        'fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-brand-950 p-0 text-white outline-none backdrop:bg-transparent open:flex open:flex-col',
        // Fades in over 420 ms and out over 200 ms; the dialog stays painted while it fades.
        'opacity-0 open:opacity-100 starting:open:opacity-0',
        'transition-[opacity,display,overlay] transition-discrete duration-200 ease-out open:duration-420',
      )}
    >
      {photo && shown !== null && (
        <>
          <div className="flex shrink-0 items-center justify-between gap-4 py-3 pr-3 pl-5 md:py-5 md:pr-6 md:pl-8">
            <p id={titleId} className="min-w-0 truncate type-small text-on-dark-muted">
              {title}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Zavřít"
              className={controlClass}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative min-h-0 flex-1 touch-pinch-zoom overflow-hidden select-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
          >
            <div
              className="absolute inset-0"
              style={{
                transform: `translate3d(calc(${-(slide ?? 0)} * (100% + ${SLIDE_GAP_PX}px) + ${offset.x}px), ${offset.y}px, 0)`,
                transition: animate ? `transform ${SLIDE_MS}ms ${SLIDE_EASE}` : 'none',
                opacity: 1 - Math.min(offset.y / CLOSE_FADE_PX, 1) / 2,
              }}
            >
              {slides.map(({ index: slideIndex, slot }) => {
                const slidePhoto = photos[slideIndex]
                return (
                  <div
                    key={slidePhoto.id}
                    aria-hidden={slot === 0 ? undefined : true}
                    className="absolute inset-0 flex items-center justify-center px-3 py-2 md:px-24"
                    style={{ transform: `translateX(calc(${slot} * (100% + ${SLIDE_GAP_PX}px)))` }}
                  >
                    <Image
                      src={slidePhoto.url}
                      alt={
                        slot === 0
                          ? (slidePhoto.caption ?? `Fotografie ${slideIndex + 1} z ${count}`)
                          : ''
                      }
                      // Real proportions come with the photo: it is sized by them, up to the
                      // stage and 82vh, so the rounded corners sit on the photo itself.
                      width={1600}
                      height={1200}
                      sizes="(min-width: 768px) calc(100vw - 192px), 100vw"
                      loading="eager"
                      fetchPriority={slot === 0 ? 'high' : 'low'}
                      draggable={false}
                      unoptimized={!isClubGalleryMedia(slidePhoto.url)}
                      className="h-auto max-h-[min(100%,82vh)] min-h-0 w-auto max-w-full min-w-0 rounded-lg shadow-lg"
                    />
                  </div>
                )
              })}
            </div>
          </div>

          <div className="shrink-0 px-3 pt-2 pb-4 md:px-10 md:pt-4 md:pb-8">
            <div
              className={cx(
                'flex items-center gap-4',
                count > 1 ? 'justify-between md:justify-center' : 'justify-center',
              )}
            >
              {count > 1 && (
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Předchozí fotografie"
                  className={cx(controlClass, sideButtonClass, 'md:left-6')}
                >
                  <ChevronLeft size={24} aria-hidden="true" />
                </button>
              )}
              <p aria-hidden="true" className="type-small font-bold text-white tabular-nums">
                {photoCounter(shown, count)}
              </p>
              {count > 1 && (
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Další fotografie"
                  className={cx(controlClass, sideButtonClass, 'md:right-6')}
                >
                  <ChevronRight size={24} aria-hidden="true" />
                </button>
              )}
            </div>
            {photo.caption && (
              <p className="mx-auto mt-2 max-w-[68ch] text-center type-small text-on-dark-muted">
                {photo.caption}
              </p>
            )}
            <p aria-live="polite" className="sr-only">
              {`Fotografie ${shown + 1} z ${count}`}
              {photo.caption ? `: ${photo.caption}` : ''}
            </p>
          </div>
        </>
      )}
    </dialog>
  )
}
