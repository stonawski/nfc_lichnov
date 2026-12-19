import 'server-only'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'
import sharp from 'sharp'

import { club } from '@/config/club'
import { bindShortWords } from '@/lib/typography'

/**
 * Share images (Open Graph and Twitter, 1200 × 630) in the design v2 look: a brand-900 card
 * with a photo on the right under a brand-900 scrim anchored to the text (DESIGN.md 5.3), the
 * crest in its white circle, a mint eyebrow and a two-tone title (white, then on-dark-muted).
 * Used by every opengraph-image.tsx; the photo is a cover from R2 or the field photo.
 */

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = 'image/png'

/** DESIGN.md 2.1. */
const BRAND_900 = '#18352a'
const BRAND_500 = '#00923f'
const MINT = '#91d3a6'
const ON_DARK_MUTED = '#bec6c3'

/**
 * The photo fills the right 720 × 630 px (public/og/field.jpg has exactly that size). Its scrim
 * runs from solid brand-900 at the frame's left edge to 12 % at the right; the text column
 * (72 to 712 px) ends where the scrim still covers 82 %, enough for on-dark-muted (5.3).
 */
const PHOTO_FRAME = { left: 480, width: 720, height: 630 }
const TEXT_WIDTH = 640
const SCRIM =
  'linear-gradient(90deg, rgba(24,53,42,1) 0%, rgba(24,53,42,0.9) 20%, rgba(24,53,42,0.82) 34%, rgba(24,53,42,0.3) 66%, rgba(24,53,42,0.12) 100%)'

/** Covers larger than this are not worth the render time; the field photo stands in. */
const MAX_PHOTO_BYTES = 12 * 1024 * 1024

type Assets = { bold: Buffer; extraBold: Buffer; crest: string; field: string }

// Satori reads only static TTF, OTF or WOFF, so the share images have their own Figtree
// instances (same OFL font as src/app/fonts/Figtree-Variable.woff2), read once per instance.
let assets: Promise<Assets> | undefined

function loadAssets(): Promise<Assets> {
  assets ??= Promise.all([
    readFile(join(process.cwd(), 'src/app/fonts/Figtree-Bold.ttf')),
    readFile(join(process.cwd(), 'src/app/fonts/Figtree-ExtraBold.ttf')),
    readFile(join(process.cwd(), 'public/brand/nfc-logo.png'), 'base64'),
    readFile(join(process.cwd(), 'public/og/field.jpg'), 'base64'),
  ])
    .then(([bold, extraBold, crest, field]) => ({
      bold,
      extraBold,
      crest: `data:image/png;base64,${crest}`,
      field: `data:image/jpeg;base64,${field}`,
    }))
    .catch((error: unknown) => {
      assets = undefined
      throw error
    })
  return assets
}

/**
 * A cover photo cropped to the photo frame as a JPEG data URI, or null when it is missing, not
 * an absolute http(s) URL, too large, unreadable or slow: the card then shows the field photo.
 * The admin uploads WebP, which the renderer of next/og draws blank, hence sharp.
 */
async function loadPhoto(url: string | null | undefined): Promise<string | null> {
  if (!url || !/^https?:\/\//.test(url)) return null
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) })
    if (!response.ok) return null
    const body = Buffer.from(await response.arrayBuffer())
    if (body.byteLength > MAX_PHOTO_BYTES) return null
    const jpeg = await sharp(body)
      .rotate()
      .resize({ width: PHOTO_FRAME.width, height: PHOTO_FRAME.height, fit: 'cover' })
      .jpeg({ quality: 80 })
      .toBuffer()
    return `data:image/jpeg;base64,${jpeg.toString('base64')}`
  } catch (error) {
    console.error(`Share image: loading ${url} failed`, error)
    return null
  }
}

/** Longer titles get a smaller size; anything past three lines ends in an ellipsis. */
function titleSize(title: string): number {
  if (title.length <= 24) return 80
  if (title.length <= 44) return 68
  if (title.length <= 70) return 58
  return 50
}

export type OgCard = {
  /** Small caps line above the title (category, „Fotogalerie", the team's league). */
  eyebrow: string
  title: string
  /** Optional second title line in on-dark-muted, like the site's two-tone headings. */
  accent?: string
  /** One line under the title: date, photo count. */
  meta?: string
  /** Absolute URL of a cover photo; without one (or when it fails) the field photo shows. */
  photo?: string | null
}

export async function renderOgCard({ eyebrow, title, accent, meta, photo }: OgCard) {
  const [{ bold, extraBold, crest, field }, cover] = await Promise.all([
    loadAssets(),
    loadPhoto(photo),
  ])
  const fontSize = titleSize(accent ? `${title} ${accent}` : title)

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        backgroundColor: BRAND_900,
        fontFamily: 'Figtree',
        color: '#ffffff',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not a page */}
      <img
        src={cover ?? field}
        alt=""
        width={PHOTO_FRAME.width}
        height={PHOTO_FRAME.height}
        style={{ position: 'absolute', top: 0, left: PHOTO_FRAME.left }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: PHOTO_FRAME.left,
          width: PHOTO_FRAME.width,
          height: PHOTO_FRAME.height,
          display: 'flex',
          backgroundImage: SCRIM,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          display: 'flex',
          backgroundColor: BRAND_500,
        }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          width: TEXT_WIDTH + 144,
          height: '100%',
          padding: '56px 72px 64px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              display: 'flex',
              width: 88,
              height: 88,
              padding: 6,
              borderRadius: 9999,
              backgroundColor: '#ffffff',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not a page */}
            <img src={crest} alt="" width={76} height={76} />
          </div>
          <div style={{ display: 'flex', fontSize: 32, fontWeight: 800, letterSpacing: -0.96 }}>
            {club.shortName}
          </div>
        </div>

        <div
          style={{ display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'center' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', width: 40, height: 4, backgroundColor: MINT }} />
            <div
              style={{
                display: 'flex',
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: 2.9,
                textTransform: 'uppercase',
                color: MINT,
              }}
            >
              {eyebrow}
            </div>
          </div>
          <div
            style={{
              display: 'block',
              marginTop: 24,
              fontSize,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: -0.035 * fontSize,
              lineClamp: accent ? 2 : 3,
            }}
          >
            {bindShortWords(title)}
          </div>
          {accent && (
            <div
              style={{
                display: 'flex',
                fontSize,
                fontWeight: 800,
                lineHeight: 1.04,
                letterSpacing: -0.035 * fontSize,
                color: ON_DARK_MUTED,
              }}
            >
              {accent}
            </div>
          )}
          {meta && (
            <div
              style={{
                display: 'flex',
                marginTop: 28,
                fontSize: 28,
                fontWeight: 700,
                color: ON_DARK_MUTED,
              }}
            >
              {meta}
            </div>
          )}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Figtree', data: bold, weight: 700, style: 'normal' },
        { name: 'Figtree', data: extraBold, weight: 800, style: 'normal' },
      ],
    },
  )
}
