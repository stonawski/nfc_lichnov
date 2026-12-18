/**
 * Public origin of the club's R2 bucket. Uploads from the admin get their URL from the
 * `media-upload-url` Edge Function (`R2_PUBLIC_URL` + object key) and live under it, e.g.
 * `news/<post id>/<uuid>-<file name>`. Also listed in `images.remotePatterns` (next.config.ts).
 */
export const R2_PUBLIC_ORIGIN = 'https://pub-949c68a2607745a18d42898477705fc3.r2.dev'
