import { describe, expect, it } from 'vitest'

import { COOKIES_SECTION_ID, legalLinks, privacyLink } from '@/config/navigation'
import { PRIVACY_PATH } from '@/content/forms'
import {
  contactFormData,
  type Inline,
  type LegalBlock,
  privacyHero,
  privacySections,
  privacySummary,
  recruitmentFormData,
} from '@/content/legal'
import { CONTACT_FIELDS, RECRUITMENT_FIELDS } from '@/lib/forms/fields'
import { STATIC_PATHS } from '@/lib/sitemap-entries'

function inlineText(part: Inline): string {
  return typeof part === 'string' ? part : part.label
}

function blockText(block: LegalBlock): string {
  switch (block.kind) {
    case 'text':
      return block.parts.map(inlineText).join('')
    case 'list':
      return block.items.map((item) => item.map(inlineText).join('')).join('\n')
    case 'facts':
      return block.rows.map((row) => `${row.term} ${inlineText(row.value)}`).join('\n')
  }
}

const sectionText = (id: string) =>
  (privacySections.find((section) => section.id === id)?.blocks ?? []).map(blockText).join('\n')

const allText = [
  ...Object.values(privacyHero),
  ...Object.values(privacySummary).flatMap((tile) => [tile.label, tile.value]),
  ...privacySections.flatMap((section) => [section.title, ...section.blocks.map(blockText)]),
].join('\n')

describe('privacy page', () => {
  it('has unique, URL-safe section ids, one of them the cookies section the footer links to', () => {
    const ids = privacySections.map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/)
    expect(ids).toContain(COOKIES_SECTION_ID)
  })

  it('is the page the forms and the footer link to, and it is in the sitemap', () => {
    expect(PRIVACY_PATH).toBe(privacyLink.href)
    expect(legalLinks.map((link) => link.href)).toEqual([
      privacyLink.href,
      `${privacyLink.href}#${COOKIES_SECTION_ID}`,
    ])
    expect(STATIC_PATHS).toContain(privacyLink.href)
  })

  it('lists every field of both forms, in the order of the form', () => {
    const forms = sectionText('formulare')
    const contact = CONTACT_FIELDS.map((field) => contactFormData[field])
    const recruitment = RECRUITMENT_FIELDS.map((field) => recruitmentFormData[field])
    // bindShortWords ties one-letter words to the next one with a no-break space.
    const plain = forms.replace(/ /g, ' ')
    let from = 0
    for (const item of [...contact, ...recruitment]) {
      const at = plain.indexOf(item, from)
      expect(at, item).toBeGreaterThanOrEqual(0)
      from = at + item.length
    }
  })

  it('asks only for the year of birth of the child', () => {
    expect(recruitmentFormData.birthYear).toMatch(/jen rok/)
    expect(allText).not.toMatch(/datum narození dítěte/i)
  })

  it('names the processors and says there is no tracking', () => {
    const processors = sectionText('prijemci')
    for (const name of ['Resend', 'Vercel', 'Supabase', 'Cloudflare']) {
      expect(processors).toContain(name)
    }
    expect(sectionText(COOKIES_SECTION_ID)).toMatch(/Nepoužíváme analytické/)
    expect(sectionText('prava')).toMatch(/Úřadu pro ochranu osobních údajů/)
  })

  it('has no em dashes and no one-letter word at a line end', () => {
    expect(allText).not.toMatch(/—/)
    expect(allText).not.toMatch(/(^|\s)[vkszouai] /i)
    expect(allText).toContain('čl. 6 odst. 1 písm. f)')
    expect(allText).not.toMatch(/(čl\.|odst\.|písm\.) /)
  })
})
