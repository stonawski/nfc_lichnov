'use client'

import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'

import { HomeLink } from '@/components/home-link'
import { ButtonLink, iconButtonClass } from '@/components/ui/button'
import { SocialIcon } from '@/components/ui/social-icon'
import { TeamDot } from '@/components/ui/team-dot'
import {
  ariaCurrent,
  contactLink,
  findActiveHref,
  isItemActive,
  socialLinks,
  type NavItem,
  type NavLink,
} from '@/config/navigation'
import { cx } from '@/lib/cx'

const NEW_WINDOW = ' (otevře se v novém okně)'

/**
 * The menu button: a white pill with a sand-200 ring, the Menu icon and the visible word „Menu"
 * (club decision, Dec 2026; an icon alone was missed). Hidden where the nav fits the bar.
 */
const menuButtonClass = cx(
  'ml-auto inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white pr-4 pl-3 type-button-sm text-brand-900 ring-1 ring-sand-200 ring-inset hover:bg-sand-100',
  'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
  '@min-[59.375rem]/bar:hidden',
)

const rowClass = cx(
  'flex min-h-12 w-full items-center gap-2 rounded-md px-4 text-left text-[1.25rem] leading-tight font-semibold tracking-[-0.02em]',
  'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out hover:bg-white',
)

/**
 * Menu below 1024 px, or wherever the nav does not fit the bar (DESIGN.md v2, 7, Mobilní menu;
 * the bar's container query is in site-header.tsx): a modal dialog with a panel from the right
 * over a blurred brand-900 /25 overlay. The native dialog keeps focus inside and the page inert.
 * Escape, a click outside, the close button and every link close it; focus then returns to the
 * menu button.
 */
export function MobileMenu({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  // Close on route change (state adjusted during render, not in an effect).
  const [renderedPath, setRenderedPath] = useState(pathname)
  if (renderedPath !== pathname) {
    setRenderedPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (!open) {
      // Fires `close`, whose handler returns focus to the menu button.
      if (dialog.open) dialog.close()
      return
    }

    dialog.showModal()
    closeRef.current?.focus()

    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    // Where the nav fits the bar (its container query, site-header.tsx) the menu button and the
    // dialog are hidden: close it then instead of leaving the page locked. A hidden button has
    // no boxes, and the observer sees its size drop to zero.
    const button = buttonRef.current
    const observer = new ResizeObserver(() => {
      if (button && button.getClientRects().length === 0) setOpen(false)
    })
    if (button) observer.observe(button)

    return () => {
      observer.disconnect()
      root.style.overflow = previousOverflow
    }
  }, [open])

  function handleDialogClick(event: MouseEvent<HTMLDialogElement>) {
    // The dialog box itself is the area around the panel; every link inside closes the menu too.
    const target = event.target as HTMLElement
    if (target === event.currentTarget || target.closest('a')) setOpen(false)
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        // The bar's container query (site-header.tsx), not the window width.
        className={menuButtonClass}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu size={20} aria-hidden="true" className="shrink-0" />
        Menu
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        // Every way of closing ends here, Escape included (the browser closes the dialog itself).
        onClose={() => {
          setOpen(false)
          buttonRef.current?.focus()
        }}
        onClick={handleDialogClick}
        className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-3 text-ink-900 backdrop:bg-brand-900/25 backdrop:backdrop-blur-md motion-safe:backdrop:animate-fade-in @min-[59.375rem]/bar:hidden"
      >
        {open && (
          <div className="ml-auto flex h-full w-full max-w-[28rem] flex-col overflow-y-auto overscroll-contain rounded-lg border border-white/70 bg-card p-5 shadow-soft motion-safe:animate-panel-enter sm:rounded-xl">
            <div className="flex items-center justify-between gap-4">
              <HomeLink />
              <button
                ref={closeRef}
                type="button"
                className={iconButtonClass()}
                onClick={() => setOpen(false)}
              >
                <X size={20} aria-hidden="true" />
                <span className="sr-only">Zavřít menu</span>
              </button>
            </div>

            <nav aria-label="Hlavní navigace" className="mt-8">
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.href}>
                    {item.children?.length ? (
                      <MenuGroup item={item} pathname={pathname} />
                    ) : (
                      <MenuLink
                        link={item}
                        pathname={pathname}
                        active={isItemActive(pathname, item)}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-auto pt-8">
              <div className="rounded-lg bg-brand-900 p-5 text-white">
                <p className="type-eyebrow text-mint">NFC Lichnov</p>
                <p className="mt-2 type-subtitle">Fotbal v Lichnově. Od nejmenších až po muže.</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <ButtonLink href={contactLink.href} variant="on-dark" size="sm">
                    {contactLink.label}
                  </ButtonLink>
                  <ul className="flex items-center gap-2" aria-label="Sociální sítě">
                    {socialLinks.map((link) => (
                      <li key={link.network}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={iconButtonClass(true, 'border-white/16 bg-white/6')}
                        >
                          <SocialIcon network={link.network} size={20} />
                          <span className="sr-only">
                            {link.label}
                            {NEW_WINDOW}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}

function MenuLink({
  link,
  pathname,
  active,
}: {
  link: NavLink
  pathname: string
  active: boolean
}) {
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={rowClass}>
        {link.label}
        <ArrowUpRight size={20} aria-hidden="true" className="shrink-0 text-ink-500" />
        <span className="sr-only">{NEW_WINDOW}</span>
      </a>
    )
  }

  return (
    <Link
      href={link.href}
      aria-current={ariaCurrent(pathname, link.href, active)}
      className={cx(rowClass, active && 'bg-white text-brand-600')}
    >
      {link.label}
    </Link>
  )
}

/**
 * Týmy and Klub: a disclosure whose height animates (420 ms). The group of the current page
 * starts open. Closed groups are inert, so their links stay out of the tab order.
 */
function MenuGroup({ item, pathname }: { item: NavItem; pathname: string }) {
  const panelId = useId()
  const active = isItemActive(pathname, item)
  const [expanded, setExpanded] = useState(active)
  const links: NavLink[] = [...(item.children ?? []), ...(item.overview ? [item.overview] : [])]
  const activeChild = findActiveHref(pathname, links)

  return (
    <div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((current) => !current)}
        className={cx(rowClass, 'justify-between', active && 'text-brand-600')}
      >
        {item.label}
        <ChevronDown
          size={20}
          aria-hidden="true"
          className={cx(
            'shrink-0 text-ink-500 motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out',
            expanded && 'rotate-180',
          )}
        />
      </button>
      <div
        id={panelId}
        inert={!expanded}
        className={cx(
          'grid motion-safe:transition-[grid-template-rows] motion-safe:duration-420 motion-safe:ease-out',
          expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="mt-1 mb-2 ml-6 border-l border-sand-200 pl-3">
            {links.map((link) => (
              <li key={`${link.href}-${link.label}`}>
                <SubLink link={link} pathname={pathname} active={link.href === activeChild}>
                  {link.team && <TeamDot slug={link.team} />}
                  {link.label}
                </SubLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function SubLink({
  link,
  pathname,
  active,
  children,
}: {
  link: NavLink
  pathname: string
  active: boolean
  children: ReactNode
}) {
  return (
    <Link
      href={link.href}
      aria-current={ariaCurrent(pathname, link.href, active)}
      className={cx(
        'flex min-h-11 items-center gap-2 rounded-md px-3 text-[1rem] font-medium',
        'hover:bg-white motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
        active ? 'bg-white text-brand-600' : 'text-ink-900',
      )}
    >
      {children}
    </Link>
  )
}
