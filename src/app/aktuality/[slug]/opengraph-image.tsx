import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ImageResponse } from 'next/og'

import { club } from '@/config/club'
import { newsCategoryLabel } from '@/config/news'
import { getNewsBySlug } from '@/lib/news'
import { bindShortWords } from '@/lib/typography'

/**
 * Share image of a post without a cover (DESIGN.md: OG 1200×630). Posts with a cover set
 * `openGraph.images` in page.tsx, which takes precedence over this file.
 */
export const alt = `Aktualita ${club.shortName}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 300

/** DESIGN.md section 2. */
const FOREST = '#0F3B2A'
const CLUB_GREEN = '#00923F'
const PAPER = '#FAF8F3'

// Satori reads only static TTF, OTF or WOFF, so the share image has its own Figtree instances
// (same OFL font as src/app/fonts/Figtree-Variable.woff2), read once per server instance.
let assets: Promise<[Buffer, Buffer, string]> | undefined

function loadAssets() {
  assets ??= Promise.all([
    readFile(join(process.cwd(), 'src/app/fonts/Figtree-Bold.ttf')),
    readFile(join(process.cwd(), 'src/app/fonts/Figtree-ExtraBold.ttf')),
    readFile(join(process.cwd(), 'public/brand/nfc-logo.png'), 'base64'),
  ]).catch((error: unknown) => {
    assets = undefined
    throw error
  })
  return assets
}

/** Longer titles get a smaller size; anything past three lines ends in an ellipsis. */
function titleSize(title: string): number {
  if (title.length <= 36) return 72
  if (title.length <= 64) return 62
  return 52
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getNewsBySlug((await params).slug)
  if (!post) return new Response('Not found', { status: 404 })

  const [bold, extraBold, logo] = await loadAssets()
  const fontSize = titleSize(post.title)

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: FOREST,
        borderTop: `8px solid ${CLUB_GREEN}`,
        padding: '64px 72px 56px',
        color: PAPER,
        fontFamily: 'Figtree',
      }}
    >
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: 64 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not a page */}
        <img src={`data:image/png;base64,${logo}`} width={216} height={216} alt="" />
        <div
          style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'flex-start' }}
        >
          <div
            style={{
              display: 'flex',
              backgroundColor: CLUB_GREEN,
              color: '#000',
              padding: '10px 18px',
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            {newsCategoryLabel(post.category)}
          </div>
          <div
            style={{
              display: 'block',
              marginTop: 28,
              fontSize,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: -0.025 * fontSize,
              lineClamp: 3,
            }}
          >
            {bindShortWords(post.title)}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 30, fontWeight: 700 }}>{club.shortName}</div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Figtree', data: bold, weight: 700, style: 'normal' },
        { name: 'Figtree', data: extraBold, weight: 800, style: 'normal' },
      ],
    },
  )
}
