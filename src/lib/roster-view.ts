/**
 * Players and staff mapped to what the team page shows. Pure functions, no I/O: the queries
 * live in `@/lib/roster` (server-only), the rules here are unit tested.
 */

import { plural } from '@/lib/plural'
import type { Tables } from '@/lib/supabase/types'

/**
 * `players.position` holds English position codes (Muži, 2026-12-16: GK, CB, LB, RB, DM, CM,
 * RCM, AM, LW, ST; most players have none). Only goalkeepers get their own section; "brankář"
 * typed by hand counts too.
 */
const GOALKEEPER_KEYS: ReadonlySet<string> = new Set(['gk', 'brankar'])

/** "GK", " gk ", "Brankář" all become their lowercase key without diacritics. */
function positionKey(position: string): string {
  return position.trim().toLocaleLowerCase('cs').normalize('NFD').replace(/\p{M}/gu, '')
}

export function isGoalkeeper(position: string | null): boolean {
  return position !== null && GOALKEEPER_KEYS.has(positionKey(position))
}

/**
 * Image URL prefixes the site can show (`images.remotePatterns` in next.config.ts). A photo on
 * any other host gets the fallback instead of breaking next/image.
 */
const ALLOWED_PHOTO_PREFIXES = [
  'https://pub-949c68a2607745a18d42898477705fc3.r2.dev/players/',
  'https://pub-949c68a2607745a18d42898477705fc3.r2.dev/staff/',
  'https://media.datastore1.fotbal.cz/media/',
]

/**
 * The FAČR sync stores player photos under is.fotbal.cz, which answers 404 for every one of
 * them; the same paths are served by FAČR's media host (checked for all Muži photos on
 * 2026-12-16). Remove this once the sync stores the media host itself.
 */
const DEAD_FACR_PHOTOS = 'https://is.fotbal.cz/media/osoby/'
const LIVE_FACR_PHOTOS = 'https://media.datastore1.fotbal.cz/media/osoby/'

function showablePhoto(url: string | null): string | null {
  if (!url) return null
  const live = url.startsWith(DEAD_FACR_PHOTOS)
    ? LIVE_FACR_PHOTOS + url.slice(DEAD_FACR_PHOTOS.length)
    : url
  return ALLOWED_PHOTO_PREFIXES.some((prefix) => live.startsWith(prefix)) ? live : null
}

/** The club's own photo first, else FAČR's; null when neither can be shown. */
export function playerPhoto(photoUrl: string | null, facrPhotoUrl: string | null): string | null {
  return showablePhoto(photoUrl) ?? showablePhoto(facrPhotoUrl)
}

/** "12 zápasů · 3 góly · 1 ŽK"; unknown counts are left out, null when all are unknown. */
export function playerStats(stats: {
  matches: number | null
  goals: number | null
  yellowCards: number | null
}): string | null {
  const parts = [
    stats.matches !== null && plural(stats.matches, ['zápas', 'zápasy', 'zápasů']),
    stats.goals !== null && plural(stats.goals, ['gól', 'góly', 'gólů']),
    stats.yellowCards !== null && `${stats.yellowCards} ŽK`,
  ].filter((part): part is string => Boolean(part))
  return parts.length > 0 ? parts.join(' · ') : null
}

export type PlayerRecord = Pick<
  Tables<'players'>,
  | 'id'
  | 'first_name'
  | 'last_name'
  | 'number'
  | 'position'
  | 'photo_url'
  | 'facr_photo_url'
  | 'matches_count'
  | 'goals_count'
  | 'yellow_cards'
>

export type PlayerView = {
  id: string
  name: string
  number: number | null
  photo: string | null
  stats: string | null
}

export type RosterGroup = { key: 'goalkeepers' | 'players'; label: string; players: PlayerView[] }

export function toPlayerView(record: PlayerRecord): PlayerView {
  return {
    id: record.id,
    name: [record.first_name, record.last_name].filter(Boolean).join(' '),
    number: record.number,
    photo: playerPhoto(record.photo_url, record.facr_photo_url),
    stats: playerStats({
      matches: record.matches_count,
      goals: record.goals_count,
      yellowCards: record.yellow_cards,
    }),
  }
}

/** Most matches first (unknown counts last), then by last and first name. */
function byAppearances(a: PlayerRecord, b: PlayerRecord): number {
  return (
    (b.matches_count ?? -1) - (a.matches_count ?? -1) ||
    (a.last_name ?? '').localeCompare(b.last_name ?? '', 'cs') ||
    (a.first_name ?? '').localeCompare(b.first_name ?? '', 'cs')
  )
}

/** „Brankáři" first, then everyone else as „Hráči"; both by appearances, empty ones left out. */
export function groupRoster(records: PlayerRecord[]): RosterGroup[] {
  const sorted = [...records].sort(byAppearances)
  const groups: RosterGroup[] = [
    {
      key: 'goalkeepers',
      label: 'Brankáři',
      players: sorted.filter((record) => isGoalkeeper(record.position)).map(toPlayerView),
    },
    {
      key: 'players',
      label: 'Hráči',
      players: sorted.filter((record) => !isGoalkeeper(record.position)).map(toPlayerView),
    },
  ]
  return groups.filter((group) => group.players.length > 0)
}

export type StaffRecord = Pick<Tables<'staff'>, 'id' | 'name' | 'role' | 'photo_url'>

export type StaffView = { id: string; name: string; role: string | null; photo: string | null }

/**
 * Roles are typed in by hand ("Hlavní Trenér"); shown in sentence case like every label on the
 * site (DESIGN.md).
 */
export function staffRole(role: string | null): string | null {
  const trimmed = role?.trim()
  if (!trimmed) return null
  const lower = trimmed.toLocaleLowerCase('cs')
  return lower.charAt(0).toLocaleUpperCase('cs') + lower.slice(1)
}

export function toStaffView(record: StaffRecord): StaffView {
  return {
    id: record.id,
    name: record.name,
    role: staffRole(record.role),
    photo: showablePhoto(record.photo_url),
  }
}
