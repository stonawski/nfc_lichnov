'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { Container } from '@/components/container'
import { CloseIcon, MenuIcon, SocialIcon } from '@/components/icons'
import { NavLabel } from '@/components/nav-label'
import {
  ariaCurrent,
  eshopLink,
  findActiveHref,
  isItemActive,
  socialLinks,
  type NavItem,
} from '@/config/navigation'

const PANEL_ID = 'mobilni-menu'
const FOCUSABLE = 'a[href], button:not([disabled])'
const DESKTOP = '(min-width: 1024px)'

/**
 * Menu below 1024px: a toggle button and a full-screen forest panel under the header bar.
 * While open, focus is trapped between the button and the panel, the page behind is inert
 * and does not scroll. Escape, the button and every route change close it; focus then
 * returns to the button.
 */
export function MobileMenu({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  // Close on route change (state adjusted during render, not in an effect).
  const [renderedPath, setRenderedPath] = useState(pathname)
  if (renderedPath !== pathname) {
    setRenderedPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    const button = buttonRef.current
    const panel = panelRef.current
    if (!open || !button || !panel) return

    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    const background = [...document.querySelectorAll<HTMLElement>('#obsah, body > footer')]
    for (const element of background) element.inert = true

    panel.querySelector<HTMLElement>(FOCUSABLE)?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }
      if (event.key !== 'Tab' || !button || !panel) return

      const focusable = [button, ...panel.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const current = document.activeElement as HTMLElement | null
      const inside = current !== null && focusable.includes(current)

      if (event.shiftKey && (current === first || !inside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (current === last || !inside)) {
        event.preventDefault()
        first.focus()
      }
    }

    // The panel is hidden from 1024px up; close it instead of leaving the page locked.
    const desktop = window.matchMedia(DESKTOP)
    function handleDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    desktop.addEventListener('change', handleDesktop)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      desktop.removeEventListener('change', handleDesktop)
      root.style.overflow = previousOverflow
      for (const element of background) element.inert = false
      button.focus()
    }
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="-mr-2.5 ml-auto flex size-11 items-center justify-center lg:hidden"
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <CloseIcon size={26} /> : <MenuIcon size={26} />}
        <span className="sr-only">Menu</span>
      </button>

      <div
        ref={panelRef}
        id={PANEL_ID}
        hidden={!open}
        className="fixed inset-x-0 top-[68px] bottom-0 overflow-y-auto overscroll-contain bg-forest lg:hidden"
      >
        <Container className="flex min-h-full flex-col pt-4 pb-10">
          <nav aria-label="Hlavní navigace">
            <ul className="divide-y divide-forest-2 border-b border-forest-2">
              {items.map((item) => {
                const active = isItemActive(pathname, item)
                const activeChild = findActiveHref(pathname, item.children ?? [])
                return (
                  <li key={item.href} className="py-3">
                    <Link
                      href={item.href}
                      className="group inline-flex min-h-12 items-center text-[26px] leading-none font-extrabold tracking-[-0.01em] uppercase"
                      aria-current={ariaCurrent(pathname, item.href, active)}
                    >
                      <NavLabel active={active}>{item.label}</NavLabel>
                    </Link>
                    {item.children?.length ? (
                      <ul className="mb-2 ml-1 border-l border-forest-2 pl-4">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              className="group flex min-h-11 items-center text-[18px] font-semibold text-paper/85"
                              aria-current={ariaCurrent(
                                pathname,
                                child.href,
                                child.href === activeChild,
                              )}
                            >
                              <NavLabel active={child.href === activeChild}>{child.label}</NavLabel>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="mt-auto pt-10">
            <a
              href={eshopLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-12 items-center text-[20px] leading-none font-extrabold uppercase"
            >
              <NavLabel active={false}>{eshopLink.label}</NavLabel>
              <span className="sr-only"> (otevře se v novém okně)</span>
            </a>

            <p className="mt-8 text-eyebrow text-paper/70">Sledujte nás</p>
            <ul className="mt-3">
              {socialLinks.map((link) => (
                <li key={link.network}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-11 items-center gap-3 text-[18px] font-semibold"
                  >
                    <SocialIcon network={link.network} size={18} />
                    <NavLabel active={false}>{link.label}</NavLabel>
                    <span className="sr-only"> (otevře se v novém okně)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </div>
    </>
  )
}
