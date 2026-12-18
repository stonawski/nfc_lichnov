'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

import type { DeleteState, SlugCheck, UploadTicketResult } from '@/app/admin/(panel)/clanky/actions'
import { SLUG_PATTERN, isUuid } from '@/lib/admin/article-form'
import { PHOTO_ROWS_LIMIT } from '@/lib/admin/galleries'
import {
  type GalleryFieldErrors,
  diffPhotos,
  parseGalleryInput,
  photoUploadProblem,
  publishedAtFor,
  validateGallery,
} from '@/lib/admin/gallery-form'
import { SESSION_LOST, editorForAction } from '@/lib/admin/guard'
import { MediaError, deleteObjects, signUpload } from '@/lib/admin/media'
import { unreferencedObjectKeys } from '@/lib/admin/media-keys'
import { GALLERY_LIST_PATH } from '@/lib/admin/paths'
import { GALLERIES_CACHE_TAG } from '@/lib/galleries'
import { galleryHref } from '@/lib/gallery-view'

/**
 * Server actions of the gallery editor. Each one checks the session and `can_edit_content()`
 * again and writes with the editor's own client, so RLS has the last word.
 */

const UNIQUE_VIOLATION = '23505'
const FOREIGN_KEY_VIOLATION = '23503'
const DATABASE_ERROR = 'Uložení se nepodařilo. Zkuste to znovu, případně obnovte stránku.'
/** Ids per `in (…)` filter, so the request URL stays short. */
const ID_BATCH = 100

/** Public pages that show galleries: the home page, the list and the gallery itself (old and
 * new slug). `updateTag` also expires the cached gallery queries. */
function revalidateGalleries(slugs: (string | null | undefined)[]) {
  updateTag(GALLERIES_CACHE_TAG)
  revalidatePath('/')
  revalidatePath('/galerie')
  for (const slug of new Set(slugs)) {
    if (slug) revalidatePath(galleryHref({ slug }))
  }
}

/** Whether another gallery already uses `slug`. */
export async function checkGallerySlug(slug: unknown, galleryId: unknown): Promise<SlugCheck> {
  const editor = await editorForAction()
  if (!editor || typeof slug !== 'string' || typeof galleryId !== 'string') {
    return { status: 'unknown' }
  }
  if (!SLUG_PATTERN.test(slug) || !isUuid(galleryId)) return { status: 'unknown' }

  const { data, error } = await editor.supabase
    .from('galleries')
    .select('title')
    .eq('slug', slug)
    .neq('id', galleryId.toLowerCase())
    .limit(1)
    .maybeSingle()
  if (error) return { status: 'unknown' }
  return data ? { status: 'taken', title: data.title } : { status: 'free' }
}

/**
 * A presigned R2 upload URL for a photo of this gallery: `media-upload-url` with scope
 * "gallery", keys `galleries/<gallery id>/…`. Works before the gallery's first save.
 */
export async function createGalleryUploadUrl(request: unknown): Promise<UploadTicketResult> {
  const editor = await editorForAction()
  if (!editor) return { ok: false, error: SESSION_LOST }

  const { galleryId, fileName, contentType, fileSize } = (request ?? {}) as Record<string, unknown>
  if (
    typeof galleryId !== 'string' ||
    !isUuid(galleryId) ||
    typeof fileName !== 'string' ||
    !fileName ||
    typeof contentType !== 'string' ||
    typeof fileSize !== 'number'
  ) {
    return { ok: false, error: 'Fotku se nepodařilo připravit k nahrání.' }
  }
  const problem = photoUploadProblem({ type: contentType, size: fileSize })
  if (problem) return { ok: false, error: problem }

  try {
    const ticket = await signUpload(editor.supabase, {
      scope: 'gallery',
      resourceId: galleryId.toLowerCase(),
      fileName,
      contentType,
      fileSize,
    })
    return { ok: true, ...ticket }
  } catch (error) {
    console.error(error)
    const status = error instanceof MediaError ? error.status : null
    return {
      ok: false,
      error:
        status === 401 || status === 403
          ? SESSION_LOST
          : 'Nahrávání se nepodařilo připravit. Zkuste to znovu.',
    }
  }
}

export type GallerySaveResult =
  | { ok: true; slug: string; published: boolean; savedAt: string }
  | { ok: false; error: string; fieldErrors?: GalleryFieldErrors }

function batches<T>(items: T[], size: number): T[][] {
  const result: T[][] = []
  for (let start = 0; start < items.length; start += size) {
    result.push(items.slice(start, start + size))
  }
  return result
}

/**
 * Creates or updates a gallery with its photos, in the editor's order. Only photos that are
 * new, moved, recaptioned or removed are written. `discardedUploads` are files this editing
 * session uploaded and dropped again: together with files the saved gallery no longer uses,
 * they are deleted from R2, but only after every write succeeded.
 */
export async function saveGallery(
  raw: unknown,
  discardedUploads: unknown,
): Promise<GallerySaveResult> {
  const editor = await editorForAction()
  if (!editor) return { ok: false, error: SESSION_LOST }
  const { supabase } = editor

  const input = parseGalleryInput(raw)
  if (!input) return { ok: false, error: 'Formulář poslal neplatná data. Obnovte stránku.' }

  const validation = validateGallery(input)
  if (!validation.ok) {
    return { ok: false, error: 'Opravte zvýrazněná pole.', fieldErrors: validation.errors }
  }
  const { row, photos } = validation
  const id = input.id.toLowerCase()

  const [clash, previous, previousPhotos] = await Promise.all([
    supabase
      .from('galleries')
      .select('title')
      .eq('slug', row.slug)
      .neq('id', id)
      .limit(1)
      .maybeSingle(),
    supabase
      .from('galleries')
      .select('slug, cover_image, published, published_at')
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('gallery_images')
      .select('id, image_url, caption, sort_order')
      .eq('gallery_id', id)
      .range(0, PHOTO_ROWS_LIMIT - 1),
  ])
  if (clash.error || previous.error || previousPhotos.error) {
    console.error(
      'Loading gallery before save failed',
      clash.error ?? previous.error ?? previousPhotos.error,
    )
    return { ok: false, error: DATABASE_ERROR }
  }
  if (clash.data) {
    return {
      ok: false,
      error: 'Opravte zvýrazněná pole.',
      fieldErrors: { slug: `Tuto adresu už má galerie „${clash.data.title}“.` },
    }
  }

  const now = new Date()
  const savedAt = now.toISOString()
  const before = previous.data
  const publishedAt = publishedAtFor(
    row.published,
    before ? { published: before.published === true, publishedAt: before.published_at } : null,
    now,
  )
  const write = before
    ? supabase
        .from('galleries')
        .update({ ...row, published_at: publishedAt, updated_at: savedAt })
        .eq('id', id)
        .select('id')
    : supabase
        .from('galleries')
        // `sort_order` as the previous admin set it; the public site does not use it.
        .insert({ id, ...row, published_at: publishedAt, sort_order: 0 })
        .select('id')
  const { data: written, error: writeError } = await write
  if (writeError?.code === UNIQUE_VIOLATION) {
    return {
      ok: false,
      error: 'Opravte zvýrazněná pole.',
      fieldErrors: { slug: 'Tuto adresu už má jiná galerie.' },
    }
  }
  if (writeError || written.length === 0) {
    // Zero rows without an error: RLS refused the update.
    console.error('Saving gallery failed', writeError ?? 'no row written')
    return { ok: false, error: writeError ? DATABASE_ERROR : SESSION_LOST }
  }

  // New photo ids come from the browser. They are inserted, never upserted, so an id that
  // exists anywhere fails on the primary key instead of moving another gallery's row.
  const stored = previousPhotos.data
  const changes = diffPhotos(stored, photos)
  const photoErrors: unknown[] = []
  if (changes.insert.length > 0) {
    const { error } = await supabase
      .from('gallery_images')
      .insert(changes.insert.map((photo) => ({ ...photo, gallery_id: id })))
    if (error) photoErrors.push(error)
  }
  if (changes.update.length > 0) {
    const { error } = await supabase.from('gallery_images').upsert(
      changes.update.map((photo) => ({ ...photo, gallery_id: id, updated_at: savedAt })),
      { onConflict: 'id' },
    )
    if (error) photoErrors.push(error)
  }
  for (const ids of batches(changes.remove, ID_BATCH)) {
    const { error } = await supabase
      .from('gallery_images')
      .delete()
      .eq('gallery_id', id)
      .in('id', ids)
    if (error) photoErrors.push(error)
  }

  revalidateGalleries([before?.slug, row.slug])

  if (photoErrors.length > 0) {
    // Nothing is deleted from R2: rows that failed to go may still point at their files.
    console.error('Saving gallery photos failed', photoErrors)
    return { ok: false, error: 'Galerie je uložená, ale fotky ne. Zkuste uložit znovu.' }
  }

  const storedUrl = new Map(stored.map((photo) => [photo.id, photo.image_url]))
  const discarded = Array.isArray(discardedUploads)
    ? discardedUploads.filter((url): url is string => typeof url === 'string')
    : []
  await deleteObjects(
    supabase,
    'gallery',
    id,
    unreferencedObjectKeys(
      'gallery',
      id,
      [before?.cover_image ?? null, ...stored.map((photo) => photo.image_url), ...discarded],
      [row.cover_image, ...photos.map((photo) => storedUrl.get(photo.id) ?? photo.image_url)],
    ),
  )

  return { ok: true, slug: row.slug, published: row.published, savedAt }
}

/**
 * Deletes a gallery after the editor typed its title, then its photos' R2 files. Photo rows go
 * with it; if the foreign key does not cascade, they are deleted first, as the previous admin
 * did. `sessionUploads` are files uploaded in the open editor and not saved yet; only keys
 * under `galleries/<gallery id>/` are ever deleted.
 */
export async function deleteGallery(
  galleryId: unknown,
  confirmation: unknown,
  sessionUploads?: unknown,
): Promise<DeleteState> {
  const editor = await editorForAction()
  if (!editor) return { error: SESSION_LOST }
  if (typeof galleryId !== 'string' || !isUuid(galleryId)) return { error: 'Galerie neexistuje.' }
  const id = galleryId.toLowerCase()
  const { supabase } = editor

  const [gallery, photos] = await Promise.all([
    supabase.from('galleries').select('title, slug, cover_image').eq('id', id).maybeSingle(),
    supabase
      .from('gallery_images')
      .select('image_url')
      .eq('gallery_id', id)
      .range(0, PHOTO_ROWS_LIMIT - 1),
  ])
  if (gallery.error || photos.error) {
    return { error: 'Galerii se nepodařilo načíst. Zkuste to znovu.' }
  }
  if (!gallery.data) return { error: 'Galerie už neexistuje.' }
  if (typeof confirmation !== 'string' || confirmation.trim() !== gallery.data.title.trim()) {
    return { error: 'Opište přesně název galerie.' }
  }

  const deleteRow = () => supabase.from('galleries').delete().eq('id', id).select('id')
  let result = await deleteRow()
  if (result.error?.code === FOREIGN_KEY_VIOLATION) {
    const { error } = await supabase.from('gallery_images').delete().eq('gallery_id', id)
    if (error) {
      console.error('Deleting gallery photos failed', error)
      return { error: 'Galerii se nepodařilo smazat. Zkuste to znovu.' }
    }
    result = await deleteRow()
  }
  if (result.error || result.data.length === 0) {
    console.error('Deleting gallery failed', result.error ?? 'no row deleted')
    return { error: result.error ? 'Galerii se nepodařilo smazat. Zkuste to znovu.' : SESSION_LOST }
  }

  const unsaved = Array.isArray(sessionUploads)
    ? sessionUploads.filter((url): url is string => typeof url === 'string')
    : []
  await deleteObjects(
    supabase,
    'gallery',
    id,
    unreferencedObjectKeys(
      'gallery',
      id,
      [gallery.data.cover_image, ...photos.data.map((photo) => photo.image_url), ...unsaved],
      [],
    ),
  )
  revalidateGalleries([gallery.data.slug])
  redirect(`${GALLERY_LIST_PATH}?smazano=1`)
}
