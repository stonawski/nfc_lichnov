'use client'

import Image from 'next/image'
import { type MouseEvent, useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

import { Lightbox } from '@/components/galleries/lightbox'
import { cx } from '@/lib/cx'
import {
  type GalleryPhoto,
  isClubGalleryMedia,
  parsePhotoHash,
  photoHash,
} from '@/lib/gallery-view'

/**
 * The open photo lives in the URL hash (`#foto-3`), so a photo can be linked and the back
 * button closes the lightbox. `pushState` and `replaceState` fire no event; this one tells the
 * component to read the hash again.
 */
const HASH_WRITTEN = 'gallery:hash'

/** Marks the history entry that opening the lightbox pushed, so closing can go back. */
type LightboxHistoryState = { galleryLightbox?: boolean } | null

function pushedByLightbox(): boolean {
  return (window.history.state as LightboxHistoryState)?.galleryLightbox === true
}

/** `hash` empty: the page without a photo. */
function writeHash(hash: string, mode: 'push' | 'replace') {
  const url = hash || `${window.location.pathname}${window.location.search}`
  if (mode === 'push') {
    window.history.pushState({ galleryLightbox: true }, '', url)
  } else {
    window.history.replaceState({ galleryLightbox: pushedByLightbox() }, '', url)
  }
  window.dispatchEvent(new Event(HASH_WRITTEN))
}

const HASH_EVENTS = ['popstate', 'hashchange', HASH_WRITTEN]

function subscribe(onChange: () => void) {
  for (const type of HASH_EVENTS) window.addEventListener(type, onChange)
  return () => {
    for (const type of HASH_EVENTS) window.removeEventListener(type, onChange)
  }
}

/** The first photos load at once, the rest when they near the viewport. */
const EAGER_THUMBNAILS = 3
/** One-time entrance (DESIGN.md v2, 7, Galerie and 8): the first 12 photos, 95 ms apart. */
const REVEAL_COUNT = 12
const REVEAL_STEP_MS = 95

type GalleryPhotosProps = {
  title: string
  photos: GalleryPhoto[]
}

/**
 * The photos of an album in their own proportions (DESIGN.md v2, 7, Galerie): columns 1 / 2
 * (640 px) / 3 (1024 px), 16 px apart, radius lg on sand-100, zoom 1.02 on hover, the caption in
 * a white strip under the photo. The first 12 rise in once when the page loads. Each photo opens
 * the lightbox on click or Enter; focus returns to the photo shown last.
 */
export function GalleryPhotos({ title, photos }: GalleryPhotosProps) {
  const count = photos.length
  const index = useSyncExternalStore(
    subscribe,
    () => parsePhotoHash(window.location.hash, count),
    () => null,
  )

  const thumbnails = useRef<(HTMLAnchorElement | null)[]>([])
  const lastShown = useRef(0)
  const closing = useRef(false)

  useEffect(() => {
    if (index === null) closing.current = false
    else lastShown.current = index
  }, [index])

  const navigate = useCallback((next: number) => writeHash(photoHash(next), 'replace'), [])

  const close = useCallback(() => {
    // Escape and the close button can both fire before the history entry is gone.
    if (closing.current) return
    if (pushedByLightbox()) {
      closing.current = true
      window.history.back()
    } else {
      // Opened from a link: drop the hash without leaving the page.
      writeHash('', 'replace')
    }
  }, [])

  const returnFocus = useCallback(() => {
    thumbnails.current[lastShown.current]?.focus()
  }, [])

  function open(event: MouseEvent<HTMLAnchorElement>, photoIndex: number) {
    // Modified clicks keep their browser meaning, such as opening the photo in a new tab.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    writeHash(photoHash(photoIndex), 'push')
  }

  return (
    <>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {photos.map((photo, photoIndex) => {
          const reveal = photoIndex < REVEAL_COUNT
          return (
            // No id on the item: a `#foto-3` fragment target would make the browser scroll to it
            // and take focus out of the lightbox when the page opens with that hash.
            <li key={photo.id} className="mb-4 break-inside-avoid">
              <a
                ref={(element) => {
                  thumbnails.current[photoIndex] = element
                }}
                href={photoHash(photoIndex)}
                aria-haspopup="dialog"
                onClick={(event) => open(event, photoIndex)}
                className={cx(
                  'group block overflow-hidden rounded-lg bg-sand-100',
                  reveal && 'motion-safe:animate-reveal',
                )}
                style={reveal ? { animationDelay: `${photoIndex * REVEAL_STEP_MS}ms` } : undefined}
              >
                <span className="sr-only">
                  {`Fotografie ${photoIndex + 1} z ${count}`}
                  {photo.caption ? ', ' : ''}
                </span>
                <span className="block overflow-hidden">
                  <Image
                    src={photo.url}
                    alt=""
                    // The real proportions are unknown until the photo loads; the 4:3 box only
                    // holds the place.
                    width={1200}
                    height={900}
                    sizes="(min-width: 1280px) 384px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
                    loading={photoIndex < EAGER_THUMBNAILS ? 'eager' : 'lazy'}
                    unoptimized={!isClubGalleryMedia(photo.url)}
                    className="h-auto w-full motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out motion-safe:group-hover:scale-[1.02]"
                  />
                </span>
                {photo.caption && (
                  <span className="block border-t border-sand-200 bg-white px-4 py-3 type-small text-ink-500">
                    {photo.caption}
                  </span>
                )}
              </a>
            </li>
          )
        })}
      </ul>

      <Lightbox
        title={title}
        photos={photos}
        index={index}
        onNavigate={navigate}
        onClose={close}
        onClosed={returnFocus}
      />
    </>
  )
}
