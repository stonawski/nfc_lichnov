'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react'

import type { SlugCheck } from '@/app/admin/(panel)/clanky/actions'
import {
  type GallerySaveResult,
  checkGallerySlug,
  deleteGallery,
  saveGallery,
} from '@/app/admin/(panel)/galerie/actions'
import { DeleteSection } from '@/components/admin/delete-section'
import { DraftNotice } from '@/components/admin/draft-notice'
import {
  Field,
  Notice,
  PanelHeading,
  SelectControl,
  describedBy,
  inputClass,
  linkClass,
  saveBarClass,
  statusToneClass,
  titleInputClass,
  YouthNamesNote,
} from '@/components/admin/form'
import { GalleryPhotosField, type RemovedPhoto } from '@/components/admin/gallery-photos-field'
import { GalleryStatusChip } from '@/components/admin/gallery-table'
import { useDraft } from '@/components/admin/use-draft'
import { useUnsavedChanges } from '@/components/admin/use-unsaved-changes'
import { Button } from '@/components/ui/button'
import { CheckboxField } from '@/components/ui/field'
import { SLUG_MAX, SLUG_PATTERN, slugify } from '@/lib/admin/article-form'
import { draftKey } from '@/lib/admin/draft'
import {
  GALLERY_DESCRIPTION_MAX,
  GALLERY_TITLE_MAX,
  type GalleryField,
  type GalleryFieldErrors,
  type GalleryInput,
  type GalleryPhotoInput,
  parseGalleryInput,
  validateGallery,
} from '@/lib/admin/gallery-form'
import { galleryEditPath, galleryPreviewPath } from '@/lib/admin/paths'
import type { TeamOption } from '@/lib/admin/teams'
import { galleryHref } from '@/lib/gallery-view'

type GalleryEditorProps = {
  initial: GalleryInput
  /** Not in the database yet: its id was generated for this form. */
  isNew: boolean
  teams: TeamOption[]
  /** The stored cover was not one of the photos, so the form starts without it. */
  coverDropped?: boolean
  /** Came here right after creating the gallery. */
  justSaved?: boolean
}

type Status = { tone: 'success' | 'error'; text: string }

/** Fields in page order, with the id of the control to focus when it is invalid. */
const FIELD_IDS: [GalleryField, string][] = [
  ['title', 'nazev'],
  ['slug', 'adresa'],
  ['description', 'popis'],
  ['eventDate', 'datum-akce'],
  ['teamId', 'tym'],
  ['photos', 'fotky'],
  ['coverImage', 'fotky'],
]

function focusFirstError(errors: GalleryFieldErrors) {
  const entry = FIELD_IDS.find(([field]) => errors[field])
  if (entry) document.getElementById(entry[1])?.focus()
}

function withoutErrors(errors: GalleryFieldErrors, fields: string[]): GalleryFieldErrors {
  if (!fields.some((field) => field in errors)) return errors
  const next = { ...errors }
  for (const field of fields) delete next[field as GalleryField]
  return next
}

const sameGallery = (a: GalleryInput, b: GalleryInput) => JSON.stringify(a) === JSON.stringify(b)

/**
 * The gallery form: everything is local state until „Uložit“ sends it to the `saveGallery`
 * server action at once (gallery, photo order, captions, cover). Photos upload to R2 right
 * away; files that end up unused are deleted after the next save.
 */
export function GalleryEditor({
  initial,
  isNew,
  teams,
  coverDropped = false,
  justSaved = false,
}: GalleryEditorProps) {
  const router = useRouter()
  const [values, setValues] = useState(initial)
  const [baseline, setBaseline] = useState(initial)
  const [exists, setExists] = useState(!isNew)
  const [saved, setSaved] = useState({
    title: initial.title,
    slug: initial.slug,
    published: initial.published,
  })
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [errors, setErrors] = useState<GalleryFieldErrors>({})
  const [status, setStatus] = useState<Status | null>(
    justSaved ? { tone: 'success', text: 'Uloženo.' } : null,
  )
  const [saving, startSaving] = useTransition()
  const [uploading, setUploading] = useState(false)
  const [slugCheck, setSlugCheck] = useState<(SlugCheck & { slug: string }) | null>(null)
  const [lastRemoved, setLastRemoved] = useState<RemovedPhoto | null>(null)

  /** Files uploaded in this session; those dropped again are deleted on the next save. */
  const sessionUploads = useRef(new Set<string>())
  const discarded = useRef(new Set<string>())

  const dirty = useMemo(() => !sameGallery(values, baseline), [values, baseline])
  useUnsavedChanges(dirty || uploading)
  const draft = useDraft({
    storageKey: draftKey('galerie', isNew ? null : initial.id),
    isNew,
    initial,
    values,
    baseline,
    dirty,
    parse: parseGalleryInput,
  })

  /**
   * Brings back what the tab held before it was closed or discarded, photos and captions
   * included. A new gallery takes the draft's id, so its photos stay under galleries/<id>/.
   * Files of the lost session are not added to `sessionUploads`: removing them again leaves
   * them in R2 rather than risk a delete.
   */
  function restoreDraft() {
    const restored = draft.restore()
    if (!restored) return
    setValues(restored)
    setSlugTouched(!isNew || restored.slug !== slugify(restored.title))
    setErrors({})
    setStatus(null)
    setLastRemoved(null)
    document.getElementById('nazev')?.focus()
  }

  function discardDraft() {
    draft.discard()
    document.getElementById('nazev')?.focus()
  }

  // "?ulozeno=1" only carries the message over from /nova; drop it from the address.
  useEffect(() => {
    if (justSaved) window.history.replaceState(null, '', galleryEditPath(initial.id))
  }, [justSaved, initial.id])

  // Is the slug free? Checked 400 ms after typing stops; the save checks again.
  useEffect(() => {
    const slug = values.slug.trim()
    if (!SLUG_PATTERN.test(slug)) return
    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const result = await checkGallerySlug(slug, values.id)
        if (!cancelled) setSlugCheck({ ...result, slug })
      } catch {
        // Only a hint; the save checks for real.
      }
    }, 400)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [values.slug, values.id])
  const slugState = slugCheck?.slug === values.slug.trim() ? slugCheck : null

  function update(patch: Partial<GalleryInput>) {
    setValues((current) => ({ ...current, ...patch }))
    setErrors((current) => withoutErrors(current, Object.keys(patch)))
  }

  // Stable callbacks for the photo grid, so its tiles only re-render when their photo changes.
  const updatePhotos = useCallback(
    (change: (photos: GalleryPhotoInput[]) => GalleryPhotoInput[]) => {
      setValues((current) => ({ ...current, photos: change(current.photos) }))
      setErrors((current) => withoutErrors(current, ['photos']))
    },
    [],
  )

  const changeCover = useCallback((coverImage: string | null) => {
    setValues((current) => ({ ...current, coverImage }))
    setErrors((current) => withoutErrors(current, ['coverImage']))
  }, [])

  const addUploaded = useCallback((photo: GalleryPhotoInput) => {
    sessionUploads.current.add(photo.url)
    setValues((current) => ({ ...current, photos: [...current.photos, photo] }))
    setErrors((current) => withoutErrors(current, ['photos']))
  }, [])

  const removePhoto = useCallback((removed: RemovedPhoto) => {
    const { url, id } = removed.photo
    if (sessionUploads.current.has(url)) discarded.current.add(url)
    setValues((current) => ({
      ...current,
      photos: current.photos.filter((photo) => photo.id !== id),
      coverImage: current.coverImage === url ? null : current.coverImage,
    }))
    setErrors((current) => withoutErrors(current, ['photos', 'coverImage']))
    setLastRemoved(removed)
  }, [])

  function restorePhoto() {
    if (!lastRemoved) return
    const { photo, index, wasCover } = lastRemoved
    discarded.current.delete(photo.url)
    setValues((current) => {
      if (current.photos.some((other) => other.id === photo.id)) return current
      const photos = [...current.photos]
      photos.splice(Math.min(index, photos.length), 0, photo)
      return {
        ...current,
        photos,
        coverImage: wasCover && current.coverImage === null ? photo.url : current.coverImage,
      }
    })
    setLastRemoved(null)
  }

  const save = useCallback(() => {
    if (saving) return
    if (uploading) {
      setStatus({ tone: 'error', text: 'Počkejte, až se dokončí nahrávání fotek.' })
      return
    }
    const check = validateGallery(values)
    const nextErrors: GalleryFieldErrors = check.ok ? {} : { ...check.errors }
    if (slugState?.status === 'taken') {
      nextErrors.slug ??= `Tuto adresu už má galerie „${slugState.title}“.`
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus({ tone: 'error', text: 'Opravte zvýrazněná pole.' })
      focusFirstError(nextErrors)
      return
    }

    const snapshot = values
    const discardedNow = [...discarded.current]
    setStatus(null)
    startSaving(async () => {
      let result: GallerySaveResult
      try {
        result = await saveGallery(snapshot, discardedNow)
      } catch (error) {
        console.error(error)
        setStatus({ tone: 'error', text: 'Spojení se serverem selhalo. Zkuste uložit znovu.' })
        return
      }
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {})
        setStatus({ tone: 'error', text: result.error })
        if (result.fieldErrors) focusFirstError(result.fieldErrors)
        return
      }

      for (const url of discardedNow) discarded.current.delete(url)
      // The save deleted the removed photo's file: it can no longer come back.
      setLastRemoved((current) =>
        current && !snapshot.photos.some((photo) => photo.id === current.photo.id) ? null : current,
      )
      setBaseline(snapshot)
      setSaved({ title: snapshot.title.trim(), slug: result.slug, published: result.published })
      setErrors({})
      setStatus({ tone: 'success', text: 'Uloženo.' })
      if (!exists) {
        setExists(true)
        router.replace(`${galleryEditPath(snapshot.id)}?ulozeno=1`)
      }
    })
  }, [exists, router, saving, slugState, uploading, values])

  // Ctrl+S / Cmd+S saves.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        save()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [save])

  const slugChanged = exists && saved.published && values.slug.trim() !== saved.slug
  let slugHint: string
  if (slugState?.status === 'taken' && !errors.slug) {
    slugHint = `Tuto adresu už má galerie „${slugState.title}“.`
  } else if (slugChanged) {
    slugHint = 'Galerie je zveřejněná: po změně adresy přestanou fungovat staré odkazy na ni.'
  } else {
    slugHint = `Adresa na webu: /galerie/${values.slug.trim() || '…'}`
  }

  let statusText: Status | { tone: 'muted'; text: string } | null = status
  if (saving) statusText = { tone: 'muted', text: 'Ukládám…' }
  else if (uploading && status?.tone !== 'error') {
    statusText = { tone: 'muted', text: 'Nahrávám fotky…' }
  } else if (status?.tone !== 'error' && dirty) {
    statusText = { tone: 'muted', text: 'Neuložené změny' }
  }

  const descriptionLength = values.description.trim().length

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <GalleryStatusChip published={saved.published && exists} />
        {!exists && <span className="type-small text-ink-500">Zatím neuloženo</span>}
      </div>
      <h1 className="mt-3 type-h2 text-balance text-brand-900">
        {exists ? saved.title || 'Bez názvu' : 'Nová galerie'}
      </h1>
      {draft.pending && (
        <DraftNotice
          kind="galerie"
          draft={draft.pending}
          onRestore={restoreDraft}
          onDiscard={discardDraft}
        />
      )}
      {coverDropped && (
        <Notice tone="info" className="mt-6">
          Uložená titulní fotka není mezi fotkami galerie. Dokud nevyberete jinou, je titulní první
          fotka.
        </Notice>
      )}

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          save()
        }}
        className="mt-8"
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <div className="flex min-w-0 flex-col gap-6">
            <Field id="nazev" label="Název" error={errors.title}>
              <input
                id="nazev"
                value={values.title}
                maxLength={GALLERY_TITLE_MAX}
                onChange={(event) => {
                  const title = event.target.value
                  update(slugTouched ? { title } : { title, slug: slugify(title) })
                }}
                aria-invalid={errors.title ? true : undefined}
                aria-describedby={describedBy('nazev', { error: Boolean(errors.title) })}
                className={titleInputClass}
              />
            </Field>

            <Field
              id="adresa"
              label="Adresa galerie"
              hint={slugHint}
              error={errors.slug}
              aside={
                <button
                  type="button"
                  onClick={() => {
                    setSlugTouched(false)
                    update({ slug: slugify(values.title) })
                  }}
                  className={linkClass}
                >
                  Podle názvu
                </button>
              }
            >
              <input
                id="adresa"
                value={values.slug}
                maxLength={SLUG_MAX}
                spellCheck={false}
                autoCapitalize="off"
                onChange={(event) => {
                  setSlugTouched(true)
                  update({ slug: event.target.value.toLowerCase().replace(/\s+/g, '-') })
                }}
                aria-invalid={errors.slug || slugState?.status === 'taken' ? true : undefined}
                aria-describedby={describedBy('adresa', {
                  hint: true,
                  error: Boolean(errors.slug),
                })}
                className={inputClass}
              />
            </Field>

            <Field
              id="popis"
              label="Popis"
              optional
              hint={
                <>
                  Krátký text pod názvem galerie. <YouthNamesNote />
                </>
              }
              error={errors.description}
              aside={
                <span
                  className={`type-meta tabular-nums ${
                    descriptionLength > GALLERY_DESCRIPTION_MAX ? 'text-error' : 'text-ink-500'
                  }`}
                >
                  {descriptionLength} / {GALLERY_DESCRIPTION_MAX}
                </span>
              }
            >
              <textarea
                id="popis"
                rows={4}
                maxLength={GALLERY_DESCRIPTION_MAX}
                value={values.description}
                onChange={(event) => update({ description: event.target.value })}
                aria-invalid={errors.description ? true : undefined}
                aria-describedby={describedBy('popis', {
                  hint: true,
                  error: Boolean(errors.description),
                })}
                className={inputClass}
              />
            </Field>
          </div>

          <aside className="flex flex-col gap-10">
            <section aria-labelledby="publikace-nadpis" className="flex flex-col gap-5">
              <PanelHeading id="publikace-nadpis">Publikace</PanelHeading>
              <CheckboxField
                id="publikovano"
                label={<span className="font-bold">Publikováno</span>}
                hint="Vypnuté = skrytá galerie, vidí ji jen správci."
                checked={values.published}
                onChange={(event) => update({ published: event.target.checked })}
              />
            </section>

            <section aria-labelledby="zarazeni-nadpis" className="flex flex-col gap-5">
              <PanelHeading id="zarazeni-nadpis">Zařazení</PanelHeading>
              <Field
                id="datum-akce"
                label="Datum akce"
                optional
                hint="Den zápasu nebo akce. Podle něj se galerie řadí."
                error={errors.eventDate}
              >
                <input
                  id="datum-akce"
                  type="date"
                  value={values.eventDate}
                  onChange={(event) => update({ eventDate: event.target.value })}
                  aria-invalid={errors.eventDate ? true : undefined}
                  aria-describedby={describedBy('datum-akce', {
                    hint: true,
                    error: Boolean(errors.eventDate),
                  })}
                  className={inputClass}
                />
              </Field>
              <Field id="tym" label="Tým" error={errors.teamId}>
                <SelectControl
                  id="tym"
                  value={values.teamId}
                  onChange={(event) => update({ teamId: event.target.value })}
                >
                  <option value="">Celý klub</option>
                  {teams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                      {team.active ? '' : ' (neaktivní)'}
                    </option>
                  ))}
                </SelectControl>
              </Field>
            </section>
          </aside>
        </div>

        <div className="mt-12">
          <GalleryPhotosField
            galleryId={values.id}
            photos={values.photos}
            coverImage={values.coverImage}
            error={errors.photos ?? errors.coverImage}
            onPhotosUpdate={updatePhotos}
            onCoverChange={changeCover}
            onUploaded={addUploaded}
            onRemove={removePhoto}
            // While saving, the removed file may be about to be deleted.
            lastRemoved={saving ? null : lastRemoved}
            onRestore={restorePhoto}
            onBusyChange={setUploading}
          />
        </div>

        <div className={saveBarClass}>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Button type="submit" disabled={saving || uploading} className="disabled:cursor-wait">
              {saving ? 'Ukládám…' : 'Uložit'}
            </Button>
            <p role="status" aria-live="polite" className="min-w-0 flex-1 type-small">
              {statusText && (
                <span className={statusToneClass[statusText.tone]}>{statusText.text}</span>
              )}
            </p>
            {!exists && (
              <span className="type-small text-ink-500">
                Náhled půjde otevřít po prvním uložení.
              </span>
            )}
            {exists && (
              <span className="flex flex-wrap gap-x-5">
                <a
                  href={galleryPreviewPath(values.id)}
                  target="_blank"
                  rel="noopener"
                  className={linkClass}
                >
                  Náhled
                  <span className="sr-only"> uložené verze (otevře se v novém okně)</span>
                </a>
                {saved.published && (
                  <a
                    href={galleryHref({ slug: saved.slug })}
                    target="_blank"
                    rel="noopener"
                    className={linkClass}
                  >
                    Na webu
                    <span className="sr-only"> (otevře se v novém okně)</span>
                  </a>
                )}
              </span>
            )}
          </div>
        </div>
      </form>

      {exists && (
        <DeleteSection
          title={saved.title}
          heading="Smazání galerie"
          description="Smaže galerii i všechny její fotky, také z úložiště. Vrátit to nejde. Pokud ji chcete jen stáhnout z webu, vypněte „Publikováno“."
          buttonLabel="Smazat galerii"
          question="Smazat galerii?"
          inputLabel="Název galerie"
          onDelete={(confirmation) =>
            deleteGallery(values.id, confirmation, [...sessionUploads.current])
          }
        />
      )}
    </>
  )
}
