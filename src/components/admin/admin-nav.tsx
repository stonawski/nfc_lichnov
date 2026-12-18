'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { NavLabel } from '@/components/nav-label'
import { ADMIN_HOME, GALLERY_LIST_PATH, NEWS_LIST_PATH } from '@/lib/admin/paths'

type Item = { label: string; href: string; exact?: boolean } | { label: string; soon: true }

const items: Item[] = [
  { label: 'Přehled', href: ADMIN_HOME, exact: true },
  { label: 'Články', href: NEWS_LIST_PATH },
  { label: 'Galerie', href: GALLERY_LIST_PATH },
  { label: 'Zápasy', soon: true },
]

const itemClass = 'flex min-h-11 items-center text-[15px] leading-none font-bold uppercase'

/**
 * Main admin navigation. Sections that are not built yet show greyed out: „Zápasy“ needs a write
 * path for match overrides in Supabase first (none exists for editors).
 */
export function AdminNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Administrace">
      <ul className="flex flex-wrap items-center gap-x-6 whitespace-nowrap">
        {items.map((item) => {
          if ('soon' in item) {
            return (
              <li key={item.label} className={`${itemClass} gap-2 text-paper/60`}>
                <span>{item.label}</span>
                <span className="text-[12px] font-bold tracking-[0.06em] normal-case">
                  připravujeme
                </span>
              </li>
            )
          }
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`group ${itemClass}`}
              >
                <NavLabel active={active}>{item.label}</NavLabel>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
