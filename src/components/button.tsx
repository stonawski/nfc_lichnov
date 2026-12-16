import Link from 'next/link'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { cx } from '@/lib/cx'

export type ButtonVariant = 'solid' | 'forest' | 'paper' | 'outline' | 'link'

/** DESIGN.md section 6 (Tlačítka): 16px / 700, padding 14×22, no radius. */
const variants: Record<ButtonVariant, string> = {
  solid: 'bg-green-deep px-[22px] py-3.5 text-white hover:bg-forest',
  forest: 'bg-forest px-[22px] py-3.5 text-paper hover:bg-forest-2',
  /** On photos and forest surfaces. */
  paper: 'bg-paper px-[22px] py-3.5 text-forest hover:bg-paper-2',
  /** The 2px border eats into the padding so every variant has the same size. */
  outline: 'border-2 border-ink px-5 py-3 text-ink hover:bg-ink hover:text-paper',
  /** Inherits the text colour, so it works on paper and on forest. */
  link: 'underline decoration-club-green decoration-2 underline-offset-[6px] hover:decoration-current',
}

type StyleProps = {
  variant?: ButtonVariant
  /** Trailing „›". DESIGN.md: primary actions only. */
  chevron?: boolean
  className?: string
  children: ReactNode
}

function classes(variant: ButtonVariant, className?: string) {
  return cx(
    'inline-flex items-center justify-center gap-2 text-button motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-brand',
    variants[variant],
    className,
  )
}

type LabelProps = { variant: ButtonVariant; chevron: boolean; children: ReactNode }

/**
 * The link variant keeps the label and the chevron in one inline run, joined by a no-break
 * space, so the underline runs on under the chevron. As separate flex items it would break in
 * the gap between them.
 */
function Label({ variant, chevron, children }: LabelProps) {
  if (variant === 'link') {
    return (
      <span>
        {children}
        {chevron && (
          <>
            {'\u00a0'}
            <span aria-hidden="true">›</span>
          </>
        )}
      </span>
    )
  }

  return (
    <>
      {children}
      {chevron && <span aria-hidden="true">›</span>}
    </>
  )
}

type ButtonProps = StyleProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>

export function Button({
  variant = 'solid',
  chevron = false,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={classes(variant, className)} {...props}>
      <Label variant={variant} chevron={chevron}>
        {children}
      </Label>
    </button>
  )
}

type ButtonLinkProps = StyleProps & {
  href: string
  /** Another site: opens in a new tab. */
  external?: boolean
}

/** A link styled as a button. */
export function ButtonLink({
  variant = 'solid',
  chevron = false,
  className,
  children,
  href,
  external = false,
}: ButtonLinkProps) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes(variant, className)}
      >
        <Label variant={variant} chevron={chevron}>
          {children}
        </Label>
        <span className="sr-only"> (otevře se v novém okně)</span>
      </a>
    )
  }

  return (
    <Link href={href} className={classes(variant, className)}>
      <Label variant={variant} chevron={chevron}>
        {children}
      </Label>
    </Link>
  )
}
