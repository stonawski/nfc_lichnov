import { describe, expect, it } from 'vitest'

import {
  CONTACT_FORM_ID,
  contactFormHref,
  contactRoutes,
  contactTopicMailto,
  contactTopicMessage,
} from '@/content/contact'

describe('contactFormHref', () => {
  it('points at the form section, with the topic when there is one', () => {
    expect(contactFormHref()).toBe(`/kontakt#${CONTACT_FORM_ID}`)
    expect(contactFormHref('spoluprace')).toBe('/kontakt?tema=spoluprace#napiste-nam')
  })
})

describe('contactTopicMessage', () => {
  it('starts the message for a known topic', () => {
    expect(contactTopicMessage('spoluprace')).toMatch(/^Dobrý den,\n.*partner\.\n\n$/)
  })

  it('ignores unknown and missing topics, also names of object properties', () => {
    expect(contactTopicMessage('neco')).toBeNull()
    expect(contactTopicMessage('toString')).toBeNull()
    expect(contactTopicMessage('')).toBeNull()
    expect(contactTopicMessage(null)).toBeNull()
  })
})

describe('contactTopicMailto', () => {
  it('writes to the club with an encoded subject', () => {
    expect(contactTopicMailto('spoluprace')).toBe(
      'mailto:nfclichnov@seznam.cz?subject=Spolupr%C3%A1ce%20s%20NFC%20Lichnov',
    )
  })
})

describe('contactRoutes', () => {
  it('never sends a partner from /kontakt back to /klub/partneri', () => {
    expect(contactRoutes.map((route) => route.href)).not.toContain('/klub/partneri')
    expect(contactRoutes.map((route) => route.href)).toContain(contactFormHref('spoluprace'))
  })
})
