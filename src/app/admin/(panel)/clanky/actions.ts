'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

import {
  type FieldErrors,
  SLUG_PATTERN,
  isUuid,
  parseArticleInput,
  unreferencedObjectKeys,
  uploadProblem,
  validateArticle,
} from '@/lib/admin/article-form'
import { SESSION_LOST, editorForAction } from '@/lib/admin/guard'
import { MediaError, deleteObjects, signUpload } from '@/lib/admin/media'
import { NEWS_LIST_PATH } from '@/lib/admin/paths'
import { NEWS_CACHE_TAG } from '@/lib/news'
import { articleHref } from '@/lib/news-view'

/**
 * Server actions of the article editor. Each one checks the session and `can_edit_content()`
 * again and writes with the editor's own client, so RLS has the last word.
 */

const UNIQUE_VIOLATION = '23505'
const DATABASE_ERROR = 'Uložení se nepodařilo. Zkuste to znovu, případně obnovte stránku.'

/** Public pages that show posts: the home page, the list and the post itself (old and new
 * slug). `updateTag` also expires the cached news queries those pages and the OG images use. */
function revalidateNews(slugs: (string | null | undefined)[]) {
  updateTag(NEWS_CACHE_TAG)
  revalidatePath('/')
  revalidatePath('/aktuality')
  for (const slug of new Set(slugs)) {
    if (slug) revalidatePath(articleHref({ slug }))
  }
}

export type SlugCheck =
  { status: 'free' } | { status: 'taken'; title: string } | { status: 'unknown' }

/** Whether another post already uses `slug`. */
export async function checkSlug(slug: unknown, articleId: unknown): Promise<SlugCheck> {
  const editor = await editorForAction()
  if (!editor || typeof slug !== 'string' || typeof articleId !== 'string') {
    return { status: 'unknown' }
  }
  if (!SLUG_PATTERN.test(slug) || !isUuid(articleId)) return { status: 'unknown' }

  const { data, error } = await editor.supabase
    .from('news')
    .select('title')
    .eq('slug', slug)
    .neq('id', articleId)
    .limit(1)
    .maybeSingle()
  if (error) return { status: 'unknown' }
  return data ? { status: 'taken', title: data.title } : { status: 'free' }
}

export type UploadTicketResult =
  { ok: true; uploadUrl: string; publicUrl: string } | { ok: false; error: string }

/** A presigned R2 upload URL for a file of this article (`media-upload-url`). */
export async function createUploadUrl(request: unknown): Promise<UploadTicketResult> {
  const editor = await editorForAction()
  if (!editor) return { ok: false, error: SESSION_LOST }

  const { articleId, fileName, contentType, fileSize, kind } = (request ?? {}) as Record<
    string,
    unknown
  >
  if (
    typeof articleId !== 'string' ||
    !isUuid(articleId) ||
    typeof fileName !== 'string' ||
    !fileName ||
    typeof contentType !== 'string' ||
    typeof fileSize !== 'number' ||
    (kind !== 'cover' && kind !== 'media')
  ) {
    return { ok: false, error: 'Soubor se nepodařilo připravit k nahrání.' }
  }
  const problem = uploadProblem({ type: contentType, size: fileSize }, kind)
  if (problem) return { ok: false, error: problem }

  try {
    const ticket = await signUpload(editor.supabase, {
      scope: 'news',
      resourceId: articleId.toLowerCase(),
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

export type SaveResult =
  | { ok: true; slug: string; published: boolean; publishedAt: string | null; savedAt: string }
  | { ok: false; error: string; fieldErrors?: FieldErrors }

/**
 * Creates or updates a post with its media, in the editor's order. `discardedUploads` are
 * files this editing session uploaded and dropped again (a replaced cover, a removed photo):
 * together with files the saved post no longer uses, they are deleted from R2 afterwards.
 */
export async function saveArticle(raw: unknown, discardedUploads: unknown): Promise<SaveResult> {
  const editor = await editorForAction()
  if (!editor) return { ok: false, error: SESSION_LOST }
  const { supabase } = editor

  const input = parseArticleInput(raw)
  if (!input) return { ok: false, error: 'Formulář poslal neplatná data. Obnovte stránku.' }

  const validation = validateArticle(input, new Date())
  if (!validation.ok) {
    return { ok: false, error: 'Opravte zvýrazněná pole.', fieldErrors: validation.errors }
  }
  const { row } = validation
  const id = input.id.toLowerCase()

  const [clash, previous] = await Promise.all([
    supabase.from('news').select('title').eq('slug', row.slug).neq('id', id).limit(1).maybeSingle(),
    supabase
      .from('news')
      .select('slug, cover_image, news_media(id, media_url)')
      .eq('id', id)
      .maybeSingle(),
  ])
  if (clash.error || previous.error) {
    console.error('Loading article before save failed', clash.error ?? previous.error)
    return { ok: false, error: DATABASE_ERROR }
  }
  if (clash.data) {
    return {
      ok: false,
      error: 'Opravte zvýrazněná pole.',
      fieldErrors: { slug: `Tuto adresu už má článek „${clash.data.title}“.` },
    }
  }

  // Media ids are generated in the browser; one that exists under another post is refused,
  // so a save can never move someone else's row.
  const previousMedia = previous.data?.news_media ?? []
  const ownIds = new Set(previousMedia.map((item) => item.id))
  const newIds = input.media.map((item) => item.id).filter((mediaId) => !ownIds.has(mediaId))
  if (newIds.length > 0) {
    const { data: foreign, error } = await supabase.from('news_media').select('id').in('id', newIds)
    if (error || foreign.length > 0) {
      console.error('Media id check failed', error ?? foreign)
      return { ok: false, error: DATABASE_ERROR }
    }
  }

  const savedAt = new Date().toISOString()
  const write = previous.data
    ? supabase
        .from('news')
        .update({ ...row, updated_at: savedAt })
        .eq('id', id)
        .select('id')
    : supabase
        .from('news')
        .insert({ id, ...row })
        .select('id')
  const { data: written, error: writeError } = await write
  if (writeError?.code === UNIQUE_VIOLATION) {
    return {
      ok: false,
      error: 'Opravte zvýrazněná pole.',
      fieldErrors: { slug: 'Tuto adresu už má jiný článek.' },
    }
  }
  if (writeError || written.length === 0) {
    // Zero rows without an error: RLS refused the update.
    console.error('Saving article failed', writeError ?? 'no row written')
    return { ok: false, error: writeError ? DATABASE_ERROR : SESSION_LOST }
  }

  const keep = new Set(input.media.map((item) => item.id))
  const removed = previousMedia.filter((item) => !keep.has(item.id)).map((item) => item.id)
  const mediaErrors = []
  if (removed.length > 0) {
    const { error } = await supabase.from('news_media').delete().eq('news_id', id).in('id', removed)
    mediaErrors.push(error)
  }
  if (input.media.length > 0) {
    const { error } = await supabase.from('news_media').upsert(
      input.media.map((item, index) => ({
        id: item.id,
        news_id: id,
        media_type: item.type,
        media_url: item.url,
        sort_order: index,
      })),
      { onConflict: 'id' },
    )
    mediaErrors.push(error)
  }

  revalidateNews([previous.data?.slug, row.slug])

  const mediaError = mediaErrors.find(Boolean)
  if (mediaError) {
    console.error('Saving article media failed', mediaError)
    return {
      ok: false,
      error: 'Článek je uložený, ale fotky a videa ne. Zkuste uložit znovu.',
    }
  }

  const discarded = Array.isArray(discardedUploads)
    ? discardedUploads.filter((url): url is string => typeof url === 'string')
    : []
  await deleteObjects(
    supabase,
    'news',
    id,
    unreferencedObjectKeys(
      id,
      [
        previous.data?.cover_image ?? null,
        ...previousMedia.map((item) => item.media_url),
        ...discarded,
      ],
      [row.cover_image, ...input.media.map((item) => item.url)],
    ),
  )

  return {
    ok: true,
    slug: row.slug,
    published: row.published,
    publishedAt: row.published_at,
    savedAt,
  }
}

export type DeleteState = { error: string | null }

/**
 * Deletes a post after the editor typed its title. Its media rows go with it (foreign key
 * `on delete cascade`); its R2 files are deleted afterwards.
 */
export async function deleteArticle(
  articleId: unknown,
  confirmation: unknown,
): Promise<DeleteState> {
  const editor = await editorForAction()
  if (!editor) return { error: SESSION_LOST }
  if (typeof articleId !== 'string' || !isUuid(articleId)) return { error: 'Článek neexistuje.' }
  const id = articleId.toLowerCase()
  const { supabase } = editor

  const { data: article, error } = await supabase
    .from('news')
    .select('title, slug, cover_image, news_media(media_url)')
    .eq('id', id)
    .maybeSingle()
  if (error) return { error: 'Článek se nepodařilo načíst. Zkuste to znovu.' }
  if (!article) return { error: 'Článek už neexistuje.' }
  if (typeof confirmation !== 'string' || confirmation.trim() !== article.title.trim()) {
    return { error: 'Opište přesně název článku.' }
  }

  const { data: deleted, error: deleteError } = await supabase
    .from('news')
    .delete()
    .eq('id', id)
    .select('id')
  if (deleteError || deleted.length === 0) {
    console.error('Deleting article failed', deleteError ?? 'no row deleted')
    return { error: deleteError ? 'Článek se nepodařilo smazat. Zkuste to znovu.' : SESSION_LOST }
  }

  await deleteObjects(
    supabase,
    'news',
    id,
    unreferencedObjectKeys(
      id,
      [article.cover_image, ...article.news_media.map((item) => item.media_url)],
      [],
    ),
  )
  revalidateNews([article.slug])
  redirect(`${NEWS_LIST_PATH}?smazano=1`)
}
