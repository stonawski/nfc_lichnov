'use client'

import { ArrowLeft, ArrowRight, CircleAlert } from 'lucide-react'
import Image from 'next/image'
import {
  type DragEvent,
  type MouseEvent,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  PanelHeading,
  YouthNamesNote,
  iconOnlyButtonClass,
  inputClass,
  linkClass,
  smallButtonClass,
} from '@/components/admin/form'
import { describeUploadError, uploadGalleryPhoto } from '@/components/admin/gallery-upload'
import { Chip } from '@/components/ui/chip'
import { IMAGE_TYPES, IPHONE_PHOTO_HINT } from '@/lib/admin/article-form'
import {
  CAPTION_MAX,
  type GalleryPhotoInput,
  PHOTOS_MAX,
  PHOTO_TYPE_PROBLEM,
  byFileName,
  isPhotoCandidate,
  moveById,
  moveItem,
} from '@/lib/admin/gallery-form'
import { UploadQueue, type UploadJob } from '@/lib/admin/upload-queue'
import { cx } from '@/lib/cx'
import { isClubGalleryMedia, photoCount } from '@/lib/gallery-view'

/** Files uploading at once. */
const CONCURRENCY = 3
/** dataTransfer type of a photo dragged inside the grid, so file drops can tell it apart. */
const PHOTO_DRAG = 'application/x-nfc-gallery-photo'
/** The hint every caption field points to (what captions show, no children's names). */
const CAPTIONS_HINT_ID = 'popisky-napoveda'

type PhotosUpdate = (update: (photos: GalleryPhotoInput[]) => GalleryPhotoInput[]) => void

export type RemovedPhoto = { photo: GalleryPhotoInput; index: number; wasCover: boolean }

type GalleryPhotosFieldProps = {
  galleryId: string
  photos: GalleryPhotoInput[]
  coverImage: string | null
  error?: string
  /** Reorder and captions, as a functional update (stable, so tiles can skip re-rendering). */
  onPhotosUpdate: PhotosUpdate
  onCoverChange: (url: string | null) => void
  /** A finished upload, in the order the files were picked. */
  onUploaded: (photo: GalleryPhotoInput) => void
  onRemove: (removed: RemovedPhoto) => void
  /** The photo removed last, until the next save deletes its file; null when none. */
  lastRemoved: RemovedPhoto | null
  onRestore: () => void
  /** Files are waiting or uploading; the form waits for them before saving. */
  onBusyChange: (busy: boolean) => void
}

type Rejected = { key: string; name: string; message: string }

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files')

function focusLater(id: string, fallbackId?: string) {
  requestAnimationFrame(() => {
    const target = document.getElementById(id) as HTMLButtonElement | null
    if (target && !target.disabled) target.focus()
    else if (fallbackId) document.getElementById(fallbackId)?.focus()
  })
}

function percent(fraction: number): string {
  return `${Math.round(fraction * 100)} %`
}

function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className="h-1 overflow-hidden rounded-full bg-sand-200"
    >
      <div className="h-full rounded-full bg-brand-500" style={{ width: `${value * 100}%` }} />
    </div>
  )
}

/** Progress of the current batch: a summary, running files with their bars, failed files. */
function UploadProgress({
  jobs,
  onRetry,
  onDismiss,
}: {
  jobs: UploadJob[]
  onRetry: (id: string) => void
  onDismiss: (id: string) => void
}) {
  const done = jobs.filter((job) => job.status === 'done').length
  const running = jobs.filter((job) => job.status === 'running')
  const queued = jobs.filter((job) => job.status === 'queued').length
  const failed = jobs.filter((job) => job.status === 'failed')
  const active = jobs.length - failed.length
  const overall =
    active > 0 ? (done + running.reduce((sum, job) => sum + job.progress, 0)) / active : 0
  const busy = running.length + queued > 0

  return (
    <div className="mt-4 rounded-lg border border-sand-200 bg-card p-4">
      <p aria-live="polite" className="type-small font-bold">
        {busy ? `Nahrávám fotky: ${done} z ${active} hotovo` : `Nahráno ${photoCount(done)}.`}
        {failed.length > 0 && (
          <span className="text-error">
            {' '}
            · {failed.length === 1 ? '1 se nepodařila' : `${failed.length} se nepodařily`}
          </span>
        )}
      </p>
      {busy && (
        <div className="mt-2">
          <ProgressBar value={overall} label="Celkový průběh nahrávání" />
        </div>
      )}

      {running.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3">
          {running.map((job) => (
            <li key={job.id} className="type-small">
              <div className="flex justify-between gap-3">
                <span className="min-w-0 truncate">{job.name}</span>
                <span className="shrink-0 text-ink-500 tabular-nums">
                  {job.progress === 0 ? 'Připravuji…' : percent(job.progress)}
                </span>
              </div>
              <div className="mt-1">
                <ProgressBar value={job.progress} label={`Nahrávání ${job.name}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {queued > 0 && <p className="mt-3 type-small text-ink-500">Čeká na nahrání: {queued}</p>}

      {failed.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2 border-t border-sand-200 pt-3">
          {failed.map((job) => (
            <li key={job.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 type-small">
              <span className="min-w-0 flex-1 basis-60">
                <span className="font-bold">{job.name}</span>
                <span className="font-medium text-error">: {job.error}</span>
              </span>
              <span className="flex shrink-0 gap-2">
                {job.retryable && (
                  <button
                    type="button"
                    onClick={() => onRetry(job.id)}
                    className={smallButtonClass}
                  >
                    Zkusit znovu<span className="sr-only"> {job.name}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDismiss(job.id)}
                  className={smallButtonClass}
                >
                  Zavřít<span className="sr-only"> chybu {job.name}</span>
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

type PhotoTileProps = {
  photo: GalleryPhotoInput
  index: number
  count: number
  /** Chosen as the cover, or the first photo while none is chosen. */
  cover: 'chosen' | 'automatic' | null
  dropSide: 'before' | 'after' | null
  onMove: (id: string, index: number, by: -1 | 1) => void
  onCaption: (id: string, caption: string) => void
  onCover: (url: string | null) => void
  onRemove: (removed: RemovedPhoto, event: MouseEvent<HTMLElement>) => void
  onDragStart: (index: number, event: DragEvent) => void
  onDragOver: (index: number, event: DragEvent) => void
  onDrop: (index: number, event: DragEvent) => void
  onDragEnd: () => void
}

/**
 * One photo: a lazy, optimized thumbnail (never the full-size file), its position, move
 * buttons, caption, cover choice and removal. Memoised: typing a caption re-renders one tile,
 * not a hundred.
 */
const PhotoTile = memo(function PhotoTile({
  photo,
  index,
  count,
  cover,
  dropSide,
  onMove,
  onCaption,
  onCover,
  onRemove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: PhotoTileProps) {
  const position = index + 1
  return (
    <li
      onDragOver={(event) => onDragOver(index, event)}
      onDrop={(event) => onDrop(index, event)}
      className={cx(
        'relative flex min-w-0 flex-col gap-2',
        dropSide &&
          'before:absolute before:inset-y-0 before:z-10 before:w-1 before:rounded-full before:bg-brand-500',
        dropSide === 'before' && 'before:-left-2',
        dropSide === 'after' && 'before:-right-2',
      )}
    >
      <div
        draggable
        onDragStart={(event) => onDragStart(index, event)}
        onDragEnd={onDragEnd}
        title="Přetažením změníte pořadí"
        className="relative aspect-[4/3] cursor-grab overflow-hidden rounded-md bg-brand-900 active:cursor-grabbing"
      >
        <Image
          src={photo.url}
          alt={`Fotka ${position}`}
          fill
          draggable={false}
          sizes="(min-width: 1024px) 250px, (min-width: 640px) 33vw, 50vw"
          unoptimized={!isClubGalleryMedia(photo.url)}
          className="object-cover"
        />
      </div>

      {/* Every row fits a 150px tile (two columns on a 360px phone) and wraps beyond that. */}
      <div className="flex items-center gap-1">
        <span className="mr-auto type-small font-bold tabular-nums">{position}.</span>
        <button
          id={`${photo.id}-drive`}
          type="button"
          onClick={() => onMove(photo.id, index, -1)}
          disabled={index === 0}
          aria-label={`Posunout fotku ${position} o místo dopředu`}
          className={iconOnlyButtonClass}
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </button>
        <button
          id={`${photo.id}-dal`}
          type="button"
          onClick={() => onMove(photo.id, index, 1)}
          disabled={index === count - 1}
          aria-label={`Posunout fotku ${position} o místo dozadu`}
          className={iconOnlyButtonClass}
        >
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>

      <label htmlFor={`${photo.id}-popisek`} className="sr-only">
        Popisek fotky {position}
      </label>
      <input
        id={`${photo.id}-popisek`}
        value={photo.caption}
        maxLength={CAPTION_MAX}
        placeholder="Popisek"
        aria-describedby={CAPTIONS_HINT_ID}
        onChange={(event) => onCaption(photo.id, event.target.value)}
        className={inputClass}
      />

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1">
          {cover === 'chosen' && (
            <>
              <Chip>Titulní</Chip>
              <button type="button" onClick={() => onCover(null)} className={linkClass}>
                Zrušit<span className="sr-only"> titulní fotku</span>
              </button>
            </>
          )}
          {cover === 'automatic' && (
            <span title="Dokud nevyberete jinou, je titulní první fotka.">
              <Chip variant="status">Titulní</Chip>
            </span>
          )}
          {cover === null && (
            <button
              type="button"
              onClick={() => onCover(photo.url)}
              className={`${linkClass} text-left`}
            >
              Jako titulní<span className="sr-only"> nastavit fotku {position}</span>
            </button>
          )}
        </span>
        <button
          id={`${photo.id}-odebrat`}
          data-photo-remove=""
          type="button"
          onClick={(event) => onRemove({ photo, index, wasCover: cover === 'chosen' }, event)}
          aria-label={`Odebrat fotku ${position}`}
          className={smallButtonClass}
        >
          Odebrat
        </button>
      </div>
    </li>
  )
})

/**
 * Photos of the gallery (`gallery_images`): drag and drop or pick files, up to three upload at
 * once with their own progress, failed files can be retried one by one. The grid below keeps
 * the order of the public gallery: drag a photo, or use the arrow buttons (keyboard, phones).
 */
export function GalleryPhotosField({
  galleryId,
  photos,
  coverImage,
  error,
  onPhotosUpdate,
  onCoverChange,
  onUploaded,
  onRemove,
  lastRemoved,
  onRestore,
  onBusyChange,
}: GalleryPhotosFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [jobs, setJobs] = useState<UploadJob[]>([])
  const [rejected, setRejected] = useState<Rejected[]>([])
  const [draggingFiles, setDraggingFiles] = useState(false)
  /** A photo dragged inside the grid: where from, and the tile it is over. */
  const [drag, setDrag] = useState<{ from: number; over: number | null } | null>(null)
  const [announcement, setAnnouncement] = useState('')
  // Event handlers need the drag source at once, before the state above re-renders.
  const dragFrom = useRef<number | null>(null)

  // The queue outlives renders; its callbacks read the latest props through these refs.
  const callbacks = useRef({ onUploaded, onBusyChange })
  useEffect(() => {
    callbacks.current = { onUploaded, onBusyChange }
  }, [onUploaded, onBusyChange])

  const queueRef = useRef<UploadQueue<File, string> | null>(null)
  const queue = useCallback(() => {
    queueRef.current ??= new UploadQueue<File, string>({
      concurrency: CONCURRENCY,
      run: (file, onProgress) => uploadGalleryPhoto(galleryId, file, onProgress),
      onDone: (url) => callbacks.current.onUploaded({ id: crypto.randomUUID(), url, caption: '' }),
      onChange: (next) => {
        setJobs(next)
        callbacks.current.onBusyChange(
          next.some((job) => job.status === 'queued' || job.status === 'running'),
        )
      },
      describeError: describeUploadError,
    })
    return queueRef.current
  }, [galleryId])

  // A file dropped next to the drop zone would make the browser open it and lose the form.
  useEffect(() => {
    const swallow = (event: globalThis.DragEvent) => {
      if (event.dataTransfer?.types.includes('Files')) event.preventDefault()
    }
    window.addEventListener('dragover', swallow)
    window.addEventListener('drop', swallow)
    return () => {
      window.removeEventListener('dragover', swallow)
      window.removeEventListener('drop', swallow)
    }
  }, [])

  function addFiles(list: FileList | File[]) {
    const files = byFileName([...list])
    const images = files.filter(isPhotoCandidate)
    const problems: Rejected[] = files
      .filter((file) => !isPhotoCandidate(file))
      .map((file) => ({
        key: crypto.randomUUID(),
        name: file.name,
        message: PHOTO_TYPE_PROBLEM,
      }))

    const pending = jobs.filter((job) => job.status !== 'failed' && job.status !== 'done').length
    const room = Math.max(0, PHOTOS_MAX - photos.length - pending)
    if (images.length > room) {
      problems.push({
        key: 'limit',
        name: '',
        message: `Galerie může mít nejvýše ${PHOTOS_MAX} fotek. ${
          room === 0 ? 'Žádná další se nenahraje.' : `Nahraje se jen prvních ${room}.`
        }`,
      })
    }
    setRejected(problems)
    queue().add(images.slice(0, room).map((file) => ({ name: file.name, file })))
    if (inputRef.current) inputRef.current.value = ''
  }

  const move = useCallback(
    (id: string, index: number, by: -1 | 1) => {
      onPhotosUpdate((current) => moveById(current, id, by))
      setAnnouncement(`Fotka je teď na místě ${index + 1 + by}.`)
      // Moving a node in the DOM can drop its focus: keep it on the same button, or on the
      // other one when the photo reached the end.
      focusLater(by < 0 ? `${id}-drive` : `${id}-dal`, by < 0 ? `${id}-dal` : `${id}-drive`)
    },
    [onPhotosUpdate],
  )

  const caption = useCallback(
    (id: string, text: string) =>
      onPhotosUpdate((current) =>
        current.map((photo) => (photo.id === id ? { ...photo, caption: text } : photo)),
      ),
    [onPhotosUpdate],
  )

  const remove = useCallback(
    (removed: RemovedPhoto, event: MouseEvent<HTMLElement>) => {
      const tile = event.currentTarget.closest('li')
      const next = (tile?.nextElementSibling ?? tile?.previousElementSibling)?.querySelector(
        '[data-photo-remove]',
      )
      onRemove(removed)
      setAnnouncement(`Fotka ${removed.index + 1} je odebraná.`)
      if (next?.id) focusLater(next.id, 'vratit-fotku')
      else focusLater('vratit-fotku')
    },
    [onRemove],
  )

  const dragStart = useCallback((index: number, event: DragEvent) => {
    dragFrom.current = index
    setDrag({ from: index, over: null })
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData(PHOTO_DRAG, String(index))
  }, [])

  const dragOver = useCallback((index: number, event: DragEvent) => {
    const from = dragFrom.current
    if (from === null) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDrag((current) => (current?.over === index ? current : { from, over: index }))
  }, [])

  const drop = useCallback(
    (index: number, event: DragEvent) => {
      const from = dragFrom.current
      if (from === null) return
      event.preventDefault()
      event.stopPropagation()
      dragFrom.current = null
      setDrag(null)
      if (from !== index) {
        onPhotosUpdate((current) => moveItem(current, from, index))
        setAnnouncement(`Fotka je teď na místě ${index + 1}.`)
      }
    },
    [onPhotosUpdate],
  )

  const dragEnd = useCallback(() => {
    dragFrom.current = null
    setDrag(null)
  }, [])

  const sideOf = (index: number) => {
    if (!drag || drag.over !== index || drag.from === index) return null
    return drag.from < index ? 'after' : 'before'
  }

  return (
    <section
      aria-labelledby="fotky-nadpis"
      onDragOver={(event) => {
        if (!hasFiles(event) || dragFrom.current !== null) return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'copy'
        setDraggingFiles(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setDraggingFiles(false)
        }
      }}
      onDrop={(event) => {
        if (!hasFiles(event) || dragFrom.current !== null) return
        event.preventDefault()
        setDraggingFiles(false)
        addFiles(event.dataTransfer.files)
      }}
    >
      <PanelHeading id="fotky-nadpis">Fotky</PanelHeading>

      <div
        className={cx(
          'mt-4 flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-5 py-8 text-center sm:rounded-xl',
          'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
          draggingFiles ? 'border-brand-500 bg-brand-50' : 'border-field-line bg-white',
        )}
      >
        <p className="type-subtitle text-brand-900">Přetáhněte sem fotky, nebo je vyberte</p>
        <button
          id="fotky"
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-describedby={error ? 'fotky-napoveda fotky-chyba' : 'fotky-napoveda'}
          className={smallButtonClass}
        >
          Vybrat fotky
        </button>
        <div
          id="fotky-napoveda"
          className="flex max-w-[60ch] flex-col gap-1 type-small text-ink-500"
        >
          <p>
            JPG, PNG, WebP nebo AVIF. Před nahráním se zmenší na 2400 px. Přidají se na konec podle
            názvu souboru, nahrávají se po třech.
          </p>
          <p>{IPHONE_PHOTO_HINT}</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={IMAGE_TYPES.join(',')}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={(event) => {
            if (event.target.files?.length) addFiles(event.target.files)
          }}
        />
      </div>

      {error && (
        <p id="fotky-chyba" className="mt-2 flex items-start gap-1.5 type-small text-error">
          <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {rejected.length > 0 && (
        <div role="alert" className="mt-3 type-small">
          {rejected.map((problem) => (
            <p key={problem.key} className="mt-1 font-medium text-error">
              {problem.name && `${problem.name}: `}
              {problem.message}
            </p>
          ))}
        </div>
      )}
      {jobs.length > 0 && (
        <UploadProgress
          jobs={jobs}
          onRetry={(id) => queue().retry(id)}
          onDismiss={(id) => queue().dismiss(id)}
        />
      )}

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="type-small font-bold">
          {photos.length > 0 ? photoCount(photos.length) : 'Galerie zatím nemá žádné fotky.'}
        </p>
        {photos.length > 0 && (
          <p className="max-w-[70ch] type-small text-ink-500">
            {photos.length > 1 && 'Pořadí změníte přetažením fotky nebo šipkami. '}
            Titulní fotka je na dlaždici galerie; když žádnou nevyberete, je to první fotka.
          </p>
        )}
      </div>
      {photos.length > 0 && (
        <p id={CAPTIONS_HINT_ID} className="mt-2 max-w-[70ch] type-small text-ink-500">
          Popisek se na webu ukáže pod fotkou. <YouthNamesNote />
        </p>
      )}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {lastRemoved && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 rounded-lg bg-card px-4 py-1 type-small ring-1 ring-sand-200 ring-inset">
          <span>Fotka {lastRemoved.index + 1} je odebraná. Ze serveru zmizí po uložení.</span>
          <button
            id="vratit-fotku"
            type="button"
            onClick={() => {
              onRestore()
              setAnnouncement(`Fotka ${lastRemoved.index + 1} je zpátky.`)
              focusLater(`${lastRemoved.photo.id}-odebrat`)
            }}
            className={linkClass}
          >
            Vrátit
          </button>
        </div>
      )}

      {photos.length > 0 && (
        <ol className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <PhotoTile
              key={photo.id}
              photo={photo}
              index={index}
              count={photos.length}
              cover={
                coverImage === photo.url
                  ? 'chosen'
                  : coverImage === null && index === 0
                    ? 'automatic'
                    : null
              }
              dropSide={sideOf(index)}
              onMove={move}
              onCaption={caption}
              onCover={onCoverChange}
              onRemove={remove}
              onDragStart={dragStart}
              onDragOver={dragOver}
              onDrop={drop}
              onDragEnd={dragEnd}
            />
          ))}
        </ol>
      )}
    </section>
  )
}
