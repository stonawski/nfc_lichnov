import type { ReactNode, SVGProps } from 'react'

import type { SocialNetwork } from '@/config/club'

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  /** Rendered width and height in px. */
  size?: number
}

/** Decorative by default: the link or button around the icon carries the accessible name. */
function Svg({ size = 24, children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function FacebookIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
      />
    </Svg>
  )
}

export function InstagramIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <g fill="none" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
      </g>
      <circle cx="17.25" cy="6.75" r="1.25" fill="currentColor" />
    </Svg>
  )
}

export function TiktokIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M13 3h3.2c.3 2.3 1.9 3.9 4.3 4.2v3.2c-1.6 0-3.1-.5-4.3-1.3v6.4a5.5 5.5 0 1 1-5.5-5.5v3.2a2.3 2.3 0 1 0 2.3 2.3z"
      />
    </Svg>
  )
}

const socialIcons = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  tiktok: TiktokIcon,
} satisfies Record<SocialNetwork, (props: IconProps) => ReactNode>

export function SocialIcon({ network, ...props }: IconProps & { network: SocialNetwork }) {
  const Icon = socialIcons[network]
  return <Icon {...props} />
}

/** Points down; rotate it for other directions. */
export function ChevronIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path fill="none" stroke="currentColor" strokeWidth={2.5} d="m6 9 6 6 6-6" />
    </Svg>
  )
}

/** Play triangle for the video placeholder button. */
export function PlayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path fill="currentColor" d="M7 4.5v15L19.5 12z" />
    </Svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path fill="none" stroke="currentColor" strokeWidth={2} d="M3 6h18M3 12h18M3 18h18" />
    </Svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path fill="none" stroke="currentColor" strokeWidth={2} d="m5 5 14 14M19 5 5 19" />
    </Svg>
  )
}

/** Match event: goal. Simple ball, inherits the text colour. */
export function GoalIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth={2} />
      <path fill="currentColor" d="m12 7.5 4.3 3.1-1.6 5h-5.4l-1.6-5z" />
    </Svg>
  )
}

/**
 * Match event: booking. Card colours are universal signals, not brand colours: yellow has no
 * token, red uses --color-error.
 */
export function CardIcon({ color, ...props }: IconProps & { color: 'yellow' | 'red' }) {
  return (
    <Svg {...props}>
      <rect
        x="6"
        y="3"
        width="12"
        height="18"
        rx="1.5"
        fill={color === 'yellow' ? '#F2C200' : 'var(--color-error)'}
      />
    </Svg>
  )
}

/** Match event: substitution, a player coming on (arrow up) or going off (arrow down). */
export function SubstitutionIcon({ direction, ...props }: IconProps & { direction: 'on' | 'off' }) {
  return (
    <Svg {...props}>
      <path
        fill="none"
        stroke={direction === 'on' ? 'var(--color-club-green)' : 'var(--color-error)'}
        strokeWidth={2.5}
        d={direction === 'on' ? 'M12 20V5m-6 6 6-6 6 6' : 'M12 4v15m-6-6 6 6 6-6'}
      />
    </Svg>
  )
}
