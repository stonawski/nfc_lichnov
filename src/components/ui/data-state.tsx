import type { ReactNode } from 'react'

import { RetryButton } from '@/components/ui/retry-button'
import { cx } from '@/lib/cx'

/**
 * The three states of every data block (DESIGN.md v2, 7, Načítání, prázdný a chybový stav):
 * Skeleton while loading, EmptyState when there is nothing to show, ErrorState when loading
 * failed. One failing block never breaks the rest of the page.
 */

const boxClass = 'rounded-lg border px-6 py-10 text-center sm:rounded-xl'

type EmptyStateProps = {
  /** Subtitle line, such as „Zatím tu nic není". */
  title: ReactNode
  /** What is going on and what comes next, in one or two human sentences. */
  children?: ReactNode
  /** A way on, such as a light button, centred under the text. */
  action?: ReactNode
  onDark?: boolean
  className?: string
}

export function EmptyState({
  title,
  children,
  action,
  onDark = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cx(
        boxClass,
        onDark ? 'border-white/16 bg-white/6' : 'border-sand-200 bg-card',
        className,
      )}
    >
      <span aria-hidden="true" className="mx-auto block h-1 w-10 rounded-full bg-brand-500" />
      <p className={cx('mt-4 type-subtitle', onDark ? 'text-white' : 'text-brand-900')}>{title}</p>
      {children && (
        <p
          className={cx(
            'mx-auto mt-2 max-w-[60ch] type-body',
            onDark ? 'text-on-dark-muted' : 'text-ink-500',
          )}
        >
          {children}
        </p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  )
}

type ErrorStateProps = {
  /** An error boundary's `reset`; without it „Zkusit znovu" refreshes the page data. */
  onRetry?: () => void
  onDark?: boolean
  className?: string
}

/** Never a technical code or a stack trace. */
export function ErrorState({ onRetry, onDark = false, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cx(
        boxClass,
        onDark ? 'border-white/16 bg-white/6' : 'border-error-line bg-error-bg',
        className,
      )}
    >
      <span aria-hidden="true" className="mx-auto block h-1 w-10 rounded-full bg-error-accent" />
      <p className={cx('mt-4 type-subtitle', onDark ? 'text-white' : 'text-brand-900')}>
        Tohle se nepodařilo načíst
      </p>
      <p
        className={cx(
          'mx-auto mt-2 max-w-[60ch] type-body',
          onDark ? 'text-on-dark-muted' : 'text-ink-500',
        )}
      >
        Zkuste stránku načíst znovu. Když to nepomůže, napište nám.
      </p>
      <div className="mt-6 flex justify-center">
        <RetryButton onRetry={onRetry} />
      </div>
    </div>
  )
}

type SkeletonProps = {
  /** row: 80 px list row, radius lg. card: a card-shaped block, radius xl. */
  shape?: 'row' | 'card'
  count?: number
  /** Height of a card skeleton, such as `h-80`. */
  cardClassName?: string
  /** Layout of the blocks, such as a grid; a stack by default. */
  className?: string
}

/**
 * Root of a route's `loading.tsx`: at least one screen tall. React streams large pages with the
 * loading fallback first and swaps the page in a moment later; a short fallback leaves the
 * partner strip and the footer in view, and the swap pushes them down (CLS 0.13 on /tymy/muzi,
 * audit round 1). With the fallback a screen tall they wait below the fold.
 */
export function PageLoading({ children }: { children: ReactNode }) {
  return <div className="min-h-svh">{children}</div>
}

/**
 * Loading placeholder in the shape of the content. It shows after 150 ms, the sheen stops under
 * reduced motion, and screen readers hear „Načítám…" once.
 */
export function Skeleton({ shape = 'row', count = 3, cardClassName, className }: SkeletonProps) {
  return (
    <div aria-busy="true" className={cx('grid gap-4', className)}>
      <span className="sr-only">Načítám…</span>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className={cx(
            'skeleton',
            shape === 'row'
              ? 'h-20 rounded-lg'
              : cx('h-76 rounded-lg sm:rounded-xl', cardClassName),
          )}
        />
      ))}
    </div>
  )
}
