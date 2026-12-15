import { club, type SocialNetwork } from '@/config/club'

export type NavLink = {
  label: string
  href: string
  /** Opens another site in a new tab. */
  external?: boolean
}

export type NavItem = NavLink & {
  children?: NavLink[]
}

/** Team as the navigation needs it (active teams from Supabase `teams`, by sort_order). */
export type NavTeam = {
  name: string
  slug: string
}

/** Main navigation. Týmy gets its children from Supabase, see `getNavTeams`. */
export function getMainNav(teams: NavTeam[]): NavItem[] {
  return [
    { label: 'Aktuality', href: '/aktuality' },
    { label: 'Zápasy', href: '/zapasy' },
    {
      label: 'Týmy',
      href: '/tymy',
      children: teams.map((team) => ({ label: team.name, href: `/tymy/${team.slug}` })),
    },
    {
      label: 'Klub',
      href: '/klub',
      children: [
        { label: 'O klubu', href: '/klub' },
        { label: 'Historie', href: '/klub/historie' },
        { label: 'Galerie', href: '/galerie' },
        { label: 'Partneři', href: '/klub/partneri' },
      ],
    },
    { label: 'Nábor', href: '/nabor' },
    { label: 'Kontakt', href: '/kontakt' },
  ]
}

/** Footer column „Klub". */
export const footerClubNav: NavLink[] = [
  { label: 'Kontakt', href: '/kontakt' },
  { label: 'Partneři', href: '/klub/partneri' },
  { label: 'Galerie', href: '/galerie' },
  { label: 'E-shop', href: club.eshopUrl, external: true },
]

export const eshopLink: NavLink = { label: 'E-shop', href: club.eshopUrl, external: true }

export const socialLinks: (NavLink & { network: SocialNetwork })[] = [
  { network: 'facebook', label: 'Facebook', href: club.socials.facebook, external: true },
  { network: 'instagram', label: 'Instagram', href: club.socials.instagram, external: true },
  { network: 'tiktok', label: 'TikTok', href: club.socials.tiktok, external: true },
]

/** True when `pathname` is `href` or a page below it. */
function isWithin(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * The link among `links` that `pathname` belongs to: the longest matching href, so
 * /klub/historie selects Historie, not O klubu (/klub).
 */
export function findActiveHref(pathname: string, links: NavLink[]): string | undefined {
  let active: string | undefined
  for (const link of links) {
    if (link.external || !isWithin(pathname, link.href)) continue
    if (!active || link.href.length > active.length) active = link.href
  }
  return active
}

/** A top-level item is active for its own section and for every child's section. */
export function isItemActive(pathname: string, item: NavItem) {
  return (
    isWithin(pathname, item.href) || findActiveHref(pathname, item.children ?? []) !== undefined
  )
}

/** `aria-current` for a link: "page" on the page itself, "true" inside its section. */
export function ariaCurrent(pathname: string, href: string, active: boolean) {
  if (pathname === href) return 'page'
  return active ? 'true' : undefined
}
