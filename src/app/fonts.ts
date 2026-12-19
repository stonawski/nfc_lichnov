import localFont from 'next/font/local'

// Figtree variable (OFL, see ./fonts/OFL.txt), the only family (DESIGN.md v2, section 3).
// Weights 400 to 900 are used; the site sets no italics. Shared by layout.tsx and
// global-error.tsx, which replaces the root layout when that fails.
export const figtree = localFont({
  src: './fonts/Figtree-Variable.woff2',
  weight: '300 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-figtree',
})
