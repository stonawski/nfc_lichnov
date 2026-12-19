/**
 * Players and staff mapped to what the team page shows. Pure functions, no I/O: the queries
 * live in `@/lib/roster` (server-only), the rules here are unit tested.
 */

import type { Tables } from '@/lib/supabase/types'

/**
 * `players.position` holds English position codes (Muži, 2026-12-19: GK, RB, CB, LB, DM, CM, RCM,
 * AM, LW, ST; most players have none), the same codes as Daniel's admin on `main`
 * (`src/lib/playerPosition.ts`). Czech words typed by hand map to the same codes.
 */
export type PositionCode =
  | 'GK'
  | 'RB'
  | 'RCB'
  | 'CB'
  | 'LCB'
  | 'LB'
  | 'DM'
  | 'RCM'
  | 'CM'
  | 'LCM'
  | 'AM'
  | 'RW'
  | 'LW'
  | 'ST'

const POSITION_LABELS: Record<PositionCode, string> = {
  GK: 'Brankář',
  RB: 'Pravý obránce',
  RCB: 'Pravý stoper',
  CB: 'Stoper',
  LCB: 'Levý stoper',
  LB: 'Levý obránce',
  DM: 'Defenzivní záložník',
  RCM: 'Pravý střední záložník',
  CM: 'Střední záložník',
  LCM: 'Levý střední záložník',
  AM: 'Ofenzivní záložník',
  RW: 'Pravé křídlo',
  LW: 'Levé křídlo',
  ST: 'Útočník',
}

/** Other spellings (lowercase, without diacritics) of the codes. */
const POSITION_ALIASES: Record<string, PositionCode> = {
  goalkeeper: 'GK',
  brankar: 'GK',
  'right back': 'RB',
  'pravy obrance': 'RB',
  'pravy stoper': 'RCB',
  'centre back': 'CB',
  'center back': 'CB',
  stoper: 'CB',
  obrance: 'CB',
  'levy stoper': 'LCB',
  'left back': 'LB',
  'levy obrance': 'LB',
  cdm: 'DM',
  'defenzivni zaloznik': 'DM',
  'pravy stredni zaloznik': 'RCM',
  'stredni zaloznik': 'CM',
  zaloznik: 'CM',
  'levy stredni zaloznik': 'LCM',
  cam: 'AM',
  'ofenzivni zaloznik': 'AM',
  'prave kridlo': 'RW',
  'right wing': 'RW',
  'leve kridlo': 'LW',
  'left wing': 'LW',
  cf: 'ST',
  fw: 'ST',
  utocnik: 'ST',
  striker: 'ST',
  forward: 'ST',
}

/** "GK", " gk ", "Brankář" all become their lowercase key without diacritics. */
function positionKey(position: string): string {
  return position
    .trim()
    .toLocaleLowerCase('cs')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\s+/g, ' ')
}

/** The position code of a hand-typed or synced position, or null when it is not a known one. */
export function positionCode(position: string | null): PositionCode | null {
  if (!position?.trim()) return null
  const upper = position.trim().toUpperCase()
  if (upper in POSITION_LABELS) return upper as PositionCode
  return POSITION_ALIASES[positionKey(position)] ?? null
}

/** „Stoper" for CB; an unknown position as typed; „Hráč" without one. */
export function positionLabel(position: string | null): string {
  const code = positionCode(position)
  if (code) return POSITION_LABELS[code]
  return position?.trim() || 'Hráč'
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
  | 'red_cards'
>

/** A player of a team that shows names (`showsPlayerNames`), with the season's FAČR numbers. */
export type PlayerView = {
  id: string
  name: string
  number: number | null
  /** Czech position label, „Hráč" without one. */
  position: string
  photo: string | null
  /** Season numbers; an unknown count is 0. */
  matches: number
  goals: number
  yellowCards: number
  redCards: number
}

export function toPlayerView(record: PlayerRecord): PlayerView {
  return {
    id: record.id,
    name: [record.first_name, record.last_name].filter(Boolean).join(' ') || 'Hráč',
    number: record.number,
    position: positionLabel(record.position),
    photo: playerPhoto(record.photo_url, record.facr_photo_url),
    matches: record.matches_count ?? 0,
    goals: record.goals_count ?? 0,
    yellowCards: record.yellow_cards ?? 0,
    redCards: record.red_cards ?? 0,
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

/** The squad in the player strip's order: most matches first, then by name. */
export function rosterByAppearances(records: PlayerRecord[]): PlayerView[] {
  return [...records].sort(byAppearances).map(toPlayerView)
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
