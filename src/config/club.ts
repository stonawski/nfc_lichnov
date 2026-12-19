/**
 * Club facts. Supabase has no club-info table, so this constant is the single source for the
 * header, footer and contact data.
 */

export type SocialNetwork = 'facebook' | 'instagram' | 'tiktok'

export type Club = {
  /** Full legal name. DESIGN.md: only in the footer and in documents. */
  legalName: string
  shortName: string
  ico: string
  address: { street: string; zip: string; city: string }
  gps: { lat: number; lng: number }
  email: string
  /** Czech number as written for people, e.g. "604 277 488". */
  phone: string
  founded: number
  socials: Record<SocialNetwork, string>
  eshopUrl: string
}

export const club = {
  legalName: 'NFC Lichnov, z.s.',
  shortName: 'NFC Lichnov',
  ico: '60798572',
  address: { street: 'Lichnov 286', zip: '742 75', city: 'Lichnov' },
  gps: { lat: 49.5681739, lng: 18.1676489 },
  email: 'nfclichnov@seznam.cz',
  phone: '604 277 488',
  founded: 1963,
  socials: {
    facebook: 'https://www.facebook.com/NFCLichnov/',
    instagram: 'https://www.instagram.com/nfc_lichnov_z.s',
    tiktok: 'https://www.tiktok.com/@nfc.lichnov',
  },
  eshopUrl: 'https://nfclichnov.kastomi.com/',
} as const satisfies Club

/** „Lichnov 286, 742 75 Lichnov": postcode and town stay on one line, a break goes after the comma. */
export const clubAddressLine = `${club.address.street}, ${club.address.zip.replace(' ', ' ')} ${club.address.city}`

/** „49.5681739 N, 18.1676489 E", ready to paste into a navigation app. */
export const clubGpsLine = `${club.gps.lat} N, ${club.gps.lng} E`

/** `tel:` link with the Czech country code. */
export const clubPhoneHref = `tel:+420${club.phone.replace(/\s/g, '')}`

export const clubEmailHref = `mailto:${club.email}`

/** Mapy.cz pin on the club grounds (Mapy.com URL API, longitude first). */
export const clubMapUrl = `https://mapy.com/fnc/v1/showmap?mapset=basic&center=${club.gps.lng},${club.gps.lat}&zoom=17&marker=true`

/** Mapy.cz search for a place by name, e.g. a pitch from FAČR ("Trojanovice I"). */
export function mapSearchUrl(query: string): string {
  return `https://mapy.com/fnc/v1/search?query=${encodeURIComponent(query)}`
}
