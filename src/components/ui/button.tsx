import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { cx } from '@/lib/cx'

/**
 * DESIGN.md v2, 7 (Tlačítka): two sizes, one radius (md), always sentence case.
 * - dark: brand-900, hover brand-700. The default.
 * - light: white with a sand-200 ring, hover lifts 2 px with shadow-sm.
 * - on-dark: white on dark surfaces, hover brand-50.
 * - ghost: translucent, only on dark surfaces.
 * - link: brand-600 text with a 2 px brand-500 underline; link-on-dark is the mint version.
 */
export type ButtonVariant = 'dark' | 'light' | 'on-dark' | 'ghost' | 'link' | 'link-on-dark'
export type ButtonSize = 'md' | 'sm'

const variants: Record<ButtonVariant, string> = {
  dark: 'bg-brand-900 text-white hover:bg-brand-700',
  light:
    'bg-white text-brand-900 ring-1 ring-sand-200 ring-inset hover:shadow-sm motion-safe:hover:-translate-y-0.5',
  'on-dark': 'bg-white text-brand-900 hover:bg-brand-50 focus-visible:outline-white',
  ghost:
    'border border-white/16 bg-white/6 text-white hover:bg-white/12 focus-visible:outline-white',
  link: 'px-0! text-brand-600 underline decoration-brand-500 decoration-2 underline-offset-[6px] hover:text-brand-900',
  'link-on-dark':
    'px-0! text-mint underline decoration-mint decoration-2 underline-offset-[6px] hover:text-white focus-visible:outline-white',
}

const sizes: Record<ButtonSize, string> = {
  md: 'min-h-12 px-6 type-button',
  sm: 'min-h-11 px-4 type-button-sm',
}

const iconSizes: Record<ButtonSize, number> = { md: 20, sm: 16 }

/** Button classes, for elements that are not a Button or ButtonLink (a summary, a label). */
export function buttonClass(
  variant: ButtonVariant = 'dark',
  size: ButtonSize = 'md',
  className?: string,
) {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-md text-center',
    'motion-safe:transition-[background-color,color,box-shadow,translate] motion-safe:duration-200 motion-safe:ease-out',
    'disabled:cursor-not-allowed disabled:bg-sand-100 disabled:text-ink-500 disabled:shadow-none disabled:ring-0 disabled:translate-y-0',
    sizes[size],
    variants[variant],
    className,
  )
}

type StyleProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Before the label: ArrowLeft for „back" (DESIGN.md v2, 7). */
  iconStart?: LucideIcon
  /** After the label: ArrowRight for calls to action, ChevronDown for „show more". */
  iconEnd?: LucideIcon
  className?: string
  children: ReactNode
}

function Content({
  size,
  iconStart: Start,
  iconEnd: End,
  children,
}: Pick<StyleProps, 'iconStart' | 'iconEnd' | 'children'> & { size: ButtonSize }) {
  const px = iconSizes[size]
  return (
    <>
      {Start && <Start size={px} className="shrink-0" />}
      <span>{children}</span>
      {End && <End size={px} className="shrink-0" />}
    </>
  )
}

type ButtonProps = StyleProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>

export function Button({
  variant = 'dark',
  size = 'md',
  iconStart,
  iconEnd,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...props}>
      <Content size={size} iconStart={iconStart} iconEnd={iconEnd}>
        {children}
      </Content>
    </button>
  )
}

type ButtonLinkProps = StyleProps & {
  href: string
  /** Another site: opens in a new tab, ArrowUpRight by default, hidden note for screen readers. */
  external?: boolean
}

/** A link that looks like a button. */
export function ButtonLink({
  variant = 'dark',
  size = 'md',
  iconStart,
  iconEnd,
  className,
  children,
  href,
  external = false,
}: ButtonLinkProps) {
  const classes = buttonClass(variant, size, className)

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        <Content size={size} iconStart={iconStart} iconEnd={iconEnd ?? ArrowUpRight}>
          {children}
        </Content>
        <span className="sr-only"> (otevře se v novém okně)</span>
      </a>
    )
  }

  return (
    <Link href={href} className={classes}>
      <Content size={size} iconStart={iconStart} iconEnd={iconEnd}>
        {children}
      </Content>
    </Link>
  )
}

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
  /** Accessible name; the button shows only the icon. */
  label: string
  icon: LucideIcon
  onDark?: boolean
  className?: string
}

/** Icon button: 44 px circle with a ring (DESIGN.md v2, 7, Tlačítka, ikonové). */
export function iconButtonClass(onDark = false, className?: string) {
  return cx(
    'inline-flex size-11 shrink-0 items-center justify-center rounded-full ring-1 ring-inset',
    'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
    'disabled:cursor-not-allowed disabled:opacity-40',
    onDark
      ? 'text-white ring-white/16 hover:bg-white/12 focus-visible:outline-white'
      : 'bg-white text-brand-900 ring-sand-200 hover:bg-sand-100',
    className,
  )
}

export function IconButton({
  label,
  icon: Icon,
  onDark = false,
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={iconButtonClass(onDark, className)}
      {...props}
    >
      <Icon size={20} />
    </button>
  )
}
