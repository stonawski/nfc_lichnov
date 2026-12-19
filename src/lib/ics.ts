/**
 * iCalendar text (RFC 5545) for a calendar file (.ics) the site generates itself, such as
 * „Přidat do kalendáře" on an upcoming match. Pure, unit tested; no external service.
 */

const CRLF = '\r\n'

/** RFC 5545 3.1: a content line has at most 75 octets; longer lines are folded. */
const MAX_LINE_OCTETS = 75

const encoder = new TextEncoder()

/** A TEXT value with backslash, semicolon, comma and line breaks escaped (RFC 5545 3.3.11). */
export function icsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n')
}

/** A UTC date-time: 2027-03-21T14:00:00.000Z gives "20270321T140000Z". */
export function icsDateTime(instant: Date): string {
  return instant
    .toISOString()
    .replace(/\.\d{3}Z$/, 'Z')
    .replace(/[-:]/g, '')
}

/**
 * Folds a content line into parts of at most 75 octets (UTF-8), joined by CRLF and a space.
 * A character is never split: „ř" takes two octets and moves to the next part whole.
 */
export function foldLine(line: string): string {
  const parts: string[] = []
  let current = ''
  let octets = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    // A continuation line starts with the space, which counts toward its 75 octets.
    const limit = parts.length === 0 ? MAX_LINE_OCTETS : MAX_LINE_OCTETS - 1
    if (octets + size > limit) {
      parts.push(current)
      current = ''
      octets = 0
    }
    current += char
    octets += size
  }
  parts.push(current)
  return parts.join(`${CRLF} `)
}

export type IcsEvent = {
  /** Stable and globally unique, so a second download updates the event instead of adding one. */
  uid: string
  /** When the file was made. */
  stamp: Date
  start: Date
  end: Date
  summary: string
  location?: string | null
  /** Plain text; line breaks are kept. */
  description?: string | null
  url?: string | null
}

/** A calendar with one event, times in UTC, CRLF line endings. */
export function icsCalendar(event: IcsEvent, productId: string): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${productId}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.uid}`,
    `DTSTAMP:${icsDateTime(event.stamp)}`,
    `DTSTART:${icsDateTime(event.start)}`,
    `DTEND:${icsDateTime(event.end)}`,
    `SUMMARY:${icsText(event.summary)}`,
    event.location ? `LOCATION:${icsText(event.location)}` : null,
    event.description ? `DESCRIPTION:${icsText(event.description)}` : null,
    event.url ? `URL:${event.url}` : null,
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return (
    lines
      .filter((line) => line !== null)
      .map(foldLine)
      .join(CRLF) + CRLF
  )
}
