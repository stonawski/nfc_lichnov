import type { ReactNode, SVGProps } from 'react'

import type { SocialNetwork } from '@/config/club'

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  /** 16, 20 or 24 px (DESIGN.md v2, 7, Ikony). */
  size?: 16 | 20 | 24
}

/**
 * Social network icons in the lucide style (24 px grid, stroke 2, round caps). lucide-react 1.x
 * has no brand icons, so all three are drawn here. Decorative: the link around them carries the
 * name.
 */
function Outline({ size = 20, children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

function Facebook(props: IconProps) {
  return (
    <Outline {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </Outline>
  )
}

function Instagram(props: IconProps) {
  return (
    <Outline {...props}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </Outline>
  )
}

function Tiktok(props: IconProps) {
  return (
    <Outline {...props}>
      <path d="M16 3c.4 2.6 2.2 4.3 5 4.6v3.2c-1.9 0-3.6-.6-5-1.6v5.8a6 6 0 1 1-6-6v3.3a2.7 2.7 0 1 0 2.7 2.7V3z" />
    </Outline>
  )
}

const icons = {
  facebook: Facebook,
  instagram: Instagram,
  tiktok: Tiktok,
} satisfies Record<SocialNetwork, (props: IconProps) => ReactNode>

export function SocialIcon({ network, ...props }: IconProps & { network: SocialNetwork }) {
  const Icon = icons[network]
  return <Icon {...props} />
}
