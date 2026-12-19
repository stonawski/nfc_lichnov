import { describe, expect, it } from 'vitest'

import { foldLine, icsCalendar, icsDateTime, icsText } from '@/lib/ics'

const octets = (text: string) => new TextEncoder().encode(text).length

describe('icsText', () => {
  it('escapes backslash, semicolon, comma and line breaks', () => {
    expect(icsText('a\\b; c, d\ne\r\nf')).toBe('a\\\\b\\; c\\, d\\ne\\nf')
  })

  it('keeps Czech letters and colons', () => {
    expect(icsText('Dorost: Lichnov vs Kunín 12.')).toBe('Dorost: Lichnov vs Kunín 12.')
  })
})

describe('icsDateTime', () => {
  it('prints a UTC date-time without separators or milliseconds', () => {
    expect(icsDateTime(new Date('2027-03-21T14:00:00.000Z'))).toBe('20270321T140000Z')
    expect(icsDateTime(new Date('2026-12-19T08:05:09.123Z'))).toBe('20261219T080509Z')
  })
})

describe('foldLine', () => {
  it('leaves a short line alone', () => {
    expect(foldLine('SUMMARY:NFC Lichnov vs TJ Kunín')).toBe('SUMMARY:NFC Lichnov vs TJ Kunín')
  })

  it('folds at 75 octets and never splits a character', () => {
    const line = `DESCRIPTION:${'ř'.repeat(80)}`
    const parts = foldLine(line).split('\r\n')

    expect(parts.length).toBeGreaterThan(1)
    expect(octets(parts[0])).toBeLessThanOrEqual(75)
    for (const part of parts.slice(1)) {
      expect(part.startsWith(' ')).toBe(true)
      expect(octets(part)).toBeLessThanOrEqual(75)
    }
    expect(parts.map((part, index) => (index === 0 ? part : part.slice(1))).join('')).toBe(line)
    expect(parts.join('')).not.toContain('�')
  })
})

describe('icsCalendar', () => {
  const calendar = icsCalendar(
    {
      uid: 'zapas-1@nfclichnov.cz',
      stamp: new Date('2026-12-19T10:00:00Z'),
      start: new Date('2027-03-21T14:00:00Z'),
      end: new Date('2027-03-21T16:00:00Z'),
      summary: 'NFC Lichnov vs TJ Kunín, B',
      location: null,
      description: 'První řádek\nDruhý řádek',
      url: 'https://nfclichnov.cz/zapasy/1',
    },
    '-//NFC Lichnov//Test//CS',
  )
  const lines = calendar.split('\r\n')

  it('wraps one event in a calendar with CRLF line endings', () => {
    expect(lines[0]).toBe('BEGIN:VCALENDAR')
    expect(lines).toContain('VERSION:2.0')
    expect(lines).toContain('PRODID:-//NFC Lichnov//Test//CS')
    expect(lines).toContain('BEGIN:VEVENT')
    expect(lines.at(-2)).toBe('END:VCALENDAR')
    expect(calendar.endsWith('\r\n')).toBe(true)
    expect(calendar.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
  })

  it('writes the fields in UTC and escapes text', () => {
    expect(lines).toContain('UID:zapas-1@nfclichnov.cz')
    expect(lines).toContain('DTSTAMP:20261219T100000Z')
    expect(lines).toContain('DTSTART:20270321T140000Z')
    expect(lines).toContain('DTEND:20270321T160000Z')
    expect(lines).toContain('SUMMARY:NFC Lichnov vs TJ Kunín\\, B')
    expect(lines).toContain('DESCRIPTION:První řádek\\nDruhý řádek')
    expect(lines).toContain('URL:https://nfclichnov.cz/zapasy/1')
  })

  it('leaves out empty optional fields', () => {
    expect(lines.some((line) => line.startsWith('LOCATION'))).toBe(false)
  })
})
