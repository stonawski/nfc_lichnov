'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

import { ChevronIcon } from '@/components/icons'
import { NavLabel } from '@/components/nav-label'
import { ariaCurrent, findActiveHref, isItemActive, type NavItem } from '@/config/navigation'
import { cx } from '@/lib/cx'

const itemClass = 'group flex items-center gap-1.5 text-[17px] leading-none font-bold uppercase'

/**
 * Main navigation from 1024px. Týmy and Klub open a dropdown on hover and on focus;
 * Escape closes it, and it closes on every route change.
 */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<string | null>(null)

  // Close on route change (state adjusted during render, not in an effect).
  const [renderedPath, setRenderedPath] = useState(pathname)
  if (renderedPath !== pathname) {
    setRenderedPath(pathname)
    setOpen(null)
  }

  // Release focus after navigation: a focused link would otherwise keep its dropdown open.
  useEffect(() => {
    const focused = document.activeElement
    if (focused instanceof HTMLElement && navRef.current?.contains(focused)) focused.blur()
  }, [pathname])

  return (
    <nav ref={navRef} aria-label="Hlavní navigace" className="hidden h-full lg:block">
      <ul className="flex h-full gap-6 xl:gap-8">
        {items.map((item) =>
          item.children?.length ? (
            <DropdownItem
              key={item.href}
              item={item}
              pathname={pathname}
              isOpen={open === item.href}
              onOpenChange={(next) =>
                setOpen((current) => (next ? item.href : current === item.href ? null : current))
              }
            />
          ) : (
            <li key={item.href} className="flex">
              <Link
                href={item.href}
                className={itemClass}
                aria-current={ariaCurrent(pathname, item.href, isItemActive(pathname, item))}
              >
                <NavLabel active={isItemActive(pathname, item)}>{item.label}</NavLabel>
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  )
}

type DropdownItemProps = {
  item: NavItem
  pathname: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

function DropdownItem({ item, pathname, isOpen, onOpenChange }: DropdownItemProps) {
  const triggerRef = useRef<HTMLAnchorElement>(null)
  // Set while Escape moves focus back to the trigger, so that focus does not reopen it.
  const refocusing = useRef(false)
  const children = item.children ?? []
  const active = isItemActive(pathname, item)
  const activeChild = findActiveHref(pathname, children)
  const panelId = `podmenu-${item.href.replace(/\W+/g, '')}`

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !isOpen) return
    event.preventDefault()
    onOpenChange(false)
    if (document.activeElement !== triggerRef.current) {
      refocusing.current = true
      triggerRef.current?.focus()
      refocusing.current = false
    }
  }

  return (
    <li
      className="relative flex"
      onMouseEnter={() => onOpenChange(true)}
      onMouseLeave={() => onOpenChange(false)}
      onFocus={() => {
        if (!refocusing.current) onOpenChange(true)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onOpenChange(false)
      }}
      onKeyDown={handleKeyDown}
    >
      <Link
        ref={triggerRef}
        href={item.href}
        className={itemClass}
        aria-current={ariaCurrent(pathname, item.href, active)}
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <NavLabel active={active}>{item.label}</NavLabel>
        <ChevronIcon
          size={14}
          className={cx(
            'motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-brand',
            isOpen && 'rotate-180',
          )}
        />
      </Link>

      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute top-full left-0 min-w-64 border-t border-forest bg-forest-2 py-2"
      >
        <ul>
          {children.map((child) => {
            const childActive = child.href === activeChild
            return (
              <li key={child.href}>
                <Link
                  href={child.href}
                  className="group block px-5 py-3 text-[17px] font-semibold hover:bg-forest"
                  aria-current={ariaCurrent(pathname, child.href, childActive)}
                >
                  <NavLabel active={childActive}>{child.label}</NavLabel>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </li>
  )
}
