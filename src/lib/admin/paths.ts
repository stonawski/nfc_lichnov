/**
 * Admin URLs and the rules for redirecting into them. Pure, shared by the proxy, server code
 * and tests.
 */

export const ADMIN_HOME = '/admin'
export const LOGIN_PATH = '/admin/prihlaseni'
export const FORGOT_PASSWORD_PATH = '/admin/zapomenute-heslo'
export const NEW_PASSWORD_PATH = '/admin/nove-heslo'
/** Route handler that turns the link from the password reset e-mail into a session. */
export const AUTH_CALLBACK_PATH = '/admin/overeni'
export const NEWS_LIST_PATH = '/admin/clanky'
export const NEW_ARTICLE_PATH = '/admin/clanky/novy'
export const GALLERY_LIST_PATH = '/admin/galerie'
export const NEW_GALLERY_PATH = '/admin/galerie/nova'

/** Query parameter with the admin page to return to after signing in. */
export const RETURN_PARAM = 'zpet'

/** Admin pages that need no session: signing in and resetting the password. */
const PUBLIC_ADMIN_PATHS: ReadonlySet<string> = new Set([
  LOGIN_PATH,
  FORGOT_PASSWORD_PATH,
  NEW_PASSWORD_PATH,
  AUTH_CALLBACK_PATH,
])

function withoutTrailingSlash(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}

/** Whether `pathname` is one of the sign-in and password pages. */
export function isPublicAdminPath(pathname: string): boolean {
  return PUBLIC_ADMIN_PATHS.has(withoutTrailingSlash(pathname))
}

/** "/admin" itself or a path below it, by segment ("/administrace" is not one). */
export function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`)
}

/**
 * Where to go after signing in. Only admin pages that need a session are allowed, as a path on
 * this site: anything else (another origin, "//evil.example", backslashes, the login page
 * itself) gives the dashboard.
 */
export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return ADMIN_HOME
  }
  let url: URL
  try {
    url = new URL(value, 'http://admin.invalid')
  } catch {
    return ADMIN_HOME
  }
  if (url.origin !== 'http://admin.invalid') return ADMIN_HOME
  if (!isAdminPath(url.pathname) || isPublicAdminPath(url.pathname)) return ADMIN_HOME
  return `${url.pathname}${url.search}`
}

export type LoginNotice = 'opravneni' | 'odhlaseno' | 'heslo'

/** The login page, remembering the page to return to and an optional notice. */
export function loginUrl(returnTo?: string | null, notice?: LoginNotice): string {
  const params = new URLSearchParams()
  const target = returnTo ? safeReturnPath(returnTo) : ADMIN_HOME
  if (target !== ADMIN_HOME) params.set(RETURN_PARAM, target)
  if (notice) params.set('stav', notice)
  const query = params.toString()
  return query ? `${LOGIN_PATH}?${query}` : LOGIN_PATH
}

/** Editor of one article. */
export function articleEditPath(id: string): string {
  return `${NEWS_LIST_PATH}/${encodeURIComponent(id)}`
}

/** Editors-only preview of one article, also for drafts. */
export function articlePreviewPath(id: string): string {
  return `${articleEditPath(id)}/nahled`
}

/** Editor of one gallery. */
export function galleryEditPath(id: string): string {
  return `${GALLERY_LIST_PATH}/${encodeURIComponent(id)}`
}

/** Editors-only preview of one gallery, also when it is hidden. */
export function galleryPreviewPath(id: string): string {
  return `${galleryEditPath(id)}/nahled`
}
