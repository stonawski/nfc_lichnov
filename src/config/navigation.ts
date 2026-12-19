import { club, type SocialNetwork } from '@/config/club'
import { isAdultTeam } from '@/config/teams'

export type NavLink = {
  label: string
  href: string
  /** Opens another site in a new tab. */
  external?: boolean
  /** One line under the label in the desktop dropdown (DESIGN.md v2, 7, Header). */
  description?: string
  /** `teams.slug` for the team colour dot next to the label. */
  team?: string
}

export type NavItem = NavLink & {
  children?: NavLink[]
  /** Overview link at the end of a dropdown, for groups whose trigger is not a link. */
  overview?: NavLink
}

/** Team as the navigation needs it (active teams from Supabase `teams`, by sort_order). */
export type NavTeam = {
  name: string
  slug: string
}

export const eshopLink: NavLink = { label: 'E-shop', href: club.eshopUrl, external: true }

/** The call to action on the right of the header and at the bottom of the mobile menu. */
export const contactLink: NavLink = { label: 'Kontakt', href: '/kontakt' }

/**
 * Main navigation. Týmy gets its children from Supabase, see `getNavTeams`. Kontakt is not an
 * item: the header shows it as a button (DESIGN.md v2, 7, Header).
 */
export function getMainNav(teams: NavTeam[]): NavItem[] {
  return [
    { label: 'Aktuality', href: '/aktuality' },
    { label: 'Zápasy', href: '/zapasy' },
    {
      label: 'Týmy',
      href: '/tymy',
      children: teams.map((team) => ({
        label: team.name,
        href: `/tymy/${team.slug}`,
        team: team.slug,
        // Only adult team pages have players and season statistics; youth pages list trainings.
        description: isAdultTeam(team.slug) ? 'Zápasy · hráči · statistiky' : 'Zápasy · tréninky',
      })),
      overview: { label: 'Všechny týmy', href: '/tymy' },
    },
    {
      label: 'Klub',
      href: '/klub',
      children: [
        { label: 'O klubu', href: '/klub', description: 'Kdo jsme a jak klub funguje' },
        { label: 'Historie', href: '/klub/historie', description: 'Příběh fotbalu v Lichnově' },
        {
          label: 'Statistiky',
          href: '/klub/statistiky',
          description: 'Rekordy hráčů a ročníky mužů',
        },
        { label: 'Areál', href: '/klub/areal', description: 'Hřiště, tribuna a cesta k nám' },
        { label: 'Galerie', href: '/galerie', description: 'Fotky ze zápasů a akcí klubu' },
        { label: 'Partneři', href: '/klub/partneri', description: 'Kdo klub podporuje' },
      ],
    },
    { label: 'Nábor', href: '/nabor' },
    eshopLink,
  ]
}

/** Footer columns „Klub" and „Objevuj" (DESIGN.md v2, 7, Patička). */
export const footerClubNav: NavLink[] = [
  { label: 'O klubu', href: '/klub' },
  { label: 'Historie', href: '/klub/historie' },
  { label: 'Statistiky', href: '/klub/statistiky' },
  { label: 'Areál', href: '/klub/areal' },
  { label: 'Partneři', href: '/klub/partneri' },
  { label: 'Nábor', href: '/nabor' },
  eshopLink,
]

export const footerExploreNav: NavLink[] = [
  { label: 'Aktuality', href: '/aktuality' },
  { label: 'Zápasy', href: '/zapasy' },
  { label: 'Týmy', href: '/tymy' },
  { label: 'Galerie', href: '/galerie' },
]

/** Id of the cookies section on the privacy page. */
export const COOKIES_SECTION_ID = 'cookies'

/** The privacy page (texts in src/content/legal.ts); the forms link to it too. */
export const privacyLink: NavLink = {
  label: 'Ochrana osobních údajů',
  href: '/ochrana-osobnich-udaju',
}

/** Footer bottom line (DESIGN.md v2, 7, Patička): privacy and cookies. */
export const legalLinks: NavLink[] = [
  privacyLink,
  { label: 'Cookies', href: `${privacyLink.href}#${COOKIES_SECTION_ID}` },
]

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
  if (item.external) return false
  return (
    isWithin(pathname, item.href) || findActiveHref(pathname, item.children ?? []) !== undefined
  )
}

/** `aria-current` for a link: "page" on the page itself, "true" inside its section. */
export function ariaCurrent(pathname: string, href: string, active: boolean) {
  if (pathname === href) return 'page'
  return active ? 'true' : undefined
}
