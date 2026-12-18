'use client'

import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { TeamDot } from '@/components/ui/team-dot'
import { ariaCurrent, findActiveHref, isItemActive, type NavItem } from '@/config/navigation'
import { cx } from '@/lib/cx'

const NEW_WINDOW = ' (otevře se v novém okně)'

const itemClass = cx(
  'group flex min-h-11 items-center gap-1 rounded-md px-3 py-2 type-nav text-ink-900',
  'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
  'hover:text-brand-600 focus-visible:text-brand-600',
)

/**
 * The item's text with the 2 px brand-500 line under it, which grows from the left on hover and
 * focus and stays for the active section (DESIGN.md v2, 7, Header).
 */
function ItemText({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      className={cx(
        'relative after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-brand-500',
        'motion-safe:after:transition-transform motion-safe:after:duration-200 motion-safe:after:ease-out',
        active
          ? 'text-brand-600 after:scale-x-100'
          : 'after:scale-x-0 group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100',
      )}
    >
      {children}
    </span>
  )
}

/**
 * Main navigation from 1024 px. Týmy and Klub open a dropdown on hover, on keyboard focus and on
 * click (Enter, Space); Escape closes it, and it closes on every route change.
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

  // Release focus after navigation: a focused trigger would otherwise reopen its dropdown.
  useEffect(() => {
    const focused = document.activeElement
    if (focused instanceof HTMLElement && navRef.current?.contains(focused)) focused.blur()
  }, [pathname])

  return (
    <nav ref={navRef} aria-label="Hlavní navigace" className="mx-auto hidden lg:block">
      <ul className="flex items-center gap-1">
        {items.map((item) => {
          if (item.children?.length) {
            return (
              <DropdownItem
                key={item.href}
                item={item}
                pathname={pathname}
                isOpen={open === item.href}
                onOpenChange={(next) =>
                  setOpen((current) => (next ? item.href : current === item.href ? null : current))
                }
              />
            )
          }

          if (item.external) {
            return (
              <li key={item.href}>
                <a href={item.href} target="_blank" rel="noopener noreferrer" className={itemClass}>
                  <ItemText active={false}>{item.label}</ItemText>
                  <ArrowUpRight size={16} aria-hidden="true" className="shrink-0" />
                  <span className="sr-only">{NEW_WINDOW}</span>
                </a>
              </li>
            )
          }

          const active = isItemActive(pathname, item)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={itemClass}
                aria-current={ariaCurrent(pathname, item.href, active)}
              >
                <ItemText active={active}>{item.label}</ItemText>
              </Link>
            </li>
          )
        })}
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

type OpenedBy = 'hover' | 'focus' | 'click'

function DropdownItem({ item, pathname, isOpen, onOpenChange }: DropdownItemProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  // What opened the panel: a click on a panel that hover or focus opened keeps it open.
  const openedBy = useRef<OpenedBy | null>(null)
  // Set while Escape moves focus back to the trigger, so that focus does not reopen it.
  const refocusing = useRef(false)
  const children = item.children ?? []
  const active = isItemActive(pathname, item)
  const activeChild = findActiveHref(pathname, children)
  const panelId = `podmenu-${item.href.replace(/\W+/g, '')}`
  const isTeams = children.some((child) => child.team)

  function openBy(source: OpenedBy) {
    openedBy.current = source
    onOpenChange(true)
  }

  function close() {
    openedBy.current = null
    onOpenChange(false)
  }

  function handleClick() {
    if (isOpen && openedBy.current === 'click') close()
    else openBy('click')
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !isOpen) return
    event.preventDefault()
    close()
    if (document.activeElement !== triggerRef.current) {
      refocusing.current = true
      triggerRef.current?.focus()
      refocusing.current = false
    }
  }

  return (
    <li
      className="relative"
      onMouseEnter={() => {
        if (!isOpen) openBy('hover')
      }}
      onMouseLeave={close}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close()
      }}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        className={itemClass}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onFocus={(event) => {
          // Keyboard focus opens the panel; a mouse press focuses too, but hover already did.
          if (!refocusing.current && !isOpen && event.currentTarget.matches(':focus-visible')) {
            openBy('focus')
          }
        }}
        onClick={handleClick}
      >
        <ItemText active={active}>{item.label}</ItemText>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cx(
            'shrink-0 motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {/* pt-3 bridges the gap under the bar, so the pointer can reach the panel. */}
      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute top-full left-1/2 -translate-x-1/2 pt-3"
      >
        <div
          className={cx(
            'rounded-lg border border-white/85 bg-card/95 p-2 shadow-soft backdrop-blur-2xl motion-safe:animate-dropdown-enter',
            isTeams ? 'w-[432px]' : 'w-[328px]',
          )}
        >
          <ul className={cx(isTeams && 'grid grid-cols-2 gap-1')}>
            {children.map((child) => {
              const childActive = child.href === activeChild
              return (
                <li key={child.href}>
                  <Link
                    href={child.href}
                    aria-current={ariaCurrent(pathname, child.href, childActive)}
                    className={cx(
                      'group/item flex items-center justify-between gap-4 rounded-md px-3 py-3',
                      'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
                      'hover:bg-sand-100',
                      childActive && 'bg-sand-100',
                    )}
                  >
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        {child.team && <TeamDot slug={child.team} />}
                        <span
                          className={cx(
                            'type-nav',
                            childActive ? 'text-brand-600' : 'text-ink-900',
                          )}
                        >
                          {child.label}
                        </span>
                      </span>
                      <span
                        className={cx('mt-1 block type-meta text-ink-500', child.team && 'pl-4')}
                      >
                        {child.team ? 'Zápasy · hráči · statistiky' : child.description}
                      </span>
                    </span>
                    {!child.team && (
                      <ArrowUpRight
                        size={16}
                        aria-hidden="true"
                        className="shrink-0 text-ink-500 group-hover/item:text-brand-600 motion-safe:transition motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover/item:translate-x-0.5 motion-safe:group-hover/item:-translate-y-0.5"
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>

          {item.overview && (
            <div className="mt-1 border-t border-sand-200 pt-1">
              <Link
                href={item.overview.href}
                aria-current={ariaCurrent(
                  pathname,
                  item.overview.href,
                  pathname === item.overview.href,
                )}
                className="group/item flex min-h-11 items-center gap-2 rounded-md px-3 type-button-sm text-brand-600 hover:bg-sand-100 hover:text-brand-900 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out"
              >
                {item.overview.label}
                <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}
