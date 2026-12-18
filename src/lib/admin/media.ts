import 'server-only'

import { FunctionsHttpError } from '@supabase/supabase-js'

import { R2_PUBLIC_ORIGIN } from '@/config/media'
import type { AuthClient } from '@/lib/admin/guard'

/**
 * Daniel's R2 Edge Functions (supabase/functions), called with the editor's session: the
 * client sends the user's access token, and each function checks `can_edit_content()` itself.
 *
 * - `media-upload-url`: POST { scope, resourceId, fileName, contentType, fileSize } gives
 *   { uploadUrl, objectKey, publicUrl, expiresIn: 300 }. The browser then PUTs the file to
 *   `uploadUrl` with the same Content-Type. Images: JPEG, PNG, WebP, AVIF up to 12 MB; scope
 *   "news" also takes MP4 and WebM up to 100 MB. Keys: `news/<article id>/<uuid>-<name>`.
 * - `media-delete`: POST { scope, resourceId, objectKeys } gives { ok: true, deleted }. Keys
 *   must start with `news/<article id>/`.
 */

const SCOPE = 'news'

export type UploadTicket = { uploadUrl: string; publicUrl: string }

/** HTTP status of a failed function call, or null when it never got an answer. */
function statusOf(error: unknown): number | null {
  return error instanceof FunctionsHttpError && error.context instanceof Response
    ? error.context.status
    : null
}

export class MediaError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message)
  }
}

export async function signUpload(
  supabase: AuthClient,
  file: { articleId: string; fileName: string; contentType: string; fileSize: number },
): Promise<UploadTicket> {
  const { data, error } = await supabase.functions.invoke<{
    uploadUrl?: unknown
    publicUrl?: unknown
  }>('media-upload-url', {
    body: {
      scope: SCOPE,
      resourceId: file.articleId,
      fileName: file.fileName,
      contentType: file.contentType,
      fileSize: file.fileSize,
    },
  })

  if (error) throw new MediaError(`media-upload-url failed: ${error.message}`, statusOf(error))
  const { uploadUrl, publicUrl } = data ?? {}
  if (
    typeof uploadUrl !== 'string' ||
    !uploadUrl.startsWith('https://') ||
    typeof publicUrl !== 'string' ||
    !publicUrl.startsWith(`${R2_PUBLIC_ORIGIN}/${SCOPE}/`)
  ) {
    throw new MediaError('media-upload-url returned no usable URLs', null)
  }
  return { uploadUrl, publicUrl }
}

/** Deletes objects of one article from R2. Failures are logged, never thrown: they only leave
 * unused files behind, and the database change they follow has already succeeded. */
export async function deleteObjects(
  supabase: AuthClient,
  articleId: string,
  objectKeys: string[],
): Promise<void> {
  if (objectKeys.length === 0) return
  try {
    const { data, error } = await supabase.functions.invoke<{ ok?: boolean }>('media-delete', {
      body: { scope: SCOPE, resourceId: articleId, objectKeys },
    })
    if (error || data?.ok !== true) {
      console.error('media-delete failed', { articleId, objectKeys, error })
    }
  } catch (error) {
    console.error('media-delete failed', { articleId, objectKeys, error })
  }
}
