import { describe, expect, it } from 'vitest'

import { CONTACT_FIELDS, LIMITS, RECRUITMENT_FIELDS } from '@/lib/forms/fields'
import {
  contactSchema,
  formValues,
  recruitmentSchema,
  validate,
  type Validation,
} from '@/lib/forms/schema'

const NOW = new Date(2026, 11, 19)

const contact = {
  name: 'Jana Nováková',
  email: 'jana.novakova@seznam.cz',
  phone: '',
  message: 'Dobrý den, kdy hrají Muži doma?',
}

const recruitment = {
  parentName: 'Petr Svoboda',
  email: 'petr@example.cz',
  phone: '604 123 456',
  childName: 'Adam Svoboda',
  birthYear: '2018',
  team: 'mladsi-pripravka',
  note: '',
}

function checkContact(values: Partial<typeof contact>) {
  return validate(contactSchema, { ...contact, ...values })
}

function checkRecruitment(values: Partial<typeof recruitment>) {
  return validate(recruitmentSchema(NOW), { ...recruitment, ...values })
}

function errorsOf<D, F extends string>(result: Validation<D, F>): Partial<Record<F, string>> {
  return result.ok ? {} : result.errors
}

describe('contact form validation', () => {
  it('accepts a complete form without a phone', () => {
    const result = checkContact({})
    expect(result).toEqual({ ok: true, data: contact })
  })

  it('collapses whitespace in one-line fields and trims the message', () => {
    const result = checkContact({
      name: '  Jana\n  Nováková ',
      message: '\n  Dobrý den.\n\nDíky.  ',
    })
    expect(result.ok && result.data.name).toBe('Jana Nováková')
    expect(result.ok && result.data.message).toBe('Dobrý den.\n\nDíky.')
  })

  it('names every missing required field in Czech', () => {
    const result = checkContact({ name: ' ', email: '', message: '   ' })
    expect(errorsOf(result)).toEqual({
      name: 'Chybí jméno.',
      email: 'Chybí e-mail.',
      message: 'Chybí zpráva.',
    })
  })

  it('rejects a malformed e-mail with an example', () => {
    expect(errorsOf(checkContact({ email: 'jana@' })).email).toMatch(/^E-mail nemá správný tvar/)
  })

  it('accepts Czech phone formats and rejects letters', () => {
    expect(checkContact({ phone: '604 123 456' }).ok).toBe(true)
    expect(checkContact({ phone: '+420 604 123 456' }).ok).toBe(true)
    // The example number keeps no-break spaces, so it never breaks across two lines.
    const nbsp = String.fromCharCode(160)
    expect(errorsOf(checkContact({ phone: '604 12' })).phone).toBe(
      `Telefon nemá správný tvar, například 604${nbsp}123${nbsp}456.`,
    )
    expect(errorsOf(checkContact({ phone: 'zavolejte mi' })).phone).toBeDefined()
  })

  it('enforces the maximum lengths', () => {
    const errors = errorsOf(
      checkContact({
        name: 'a'.repeat(LIMITS.name + 1),
        message: 'b'.repeat(LIMITS.message + 1),
      }),
    )
    expect(errors.name).toBe('Nejvýš 100 znaků.')
    expect(errors.message).toBe('Nejvýš 3 000 znaků.')
  })
})

describe('recruitment form validation', () => {
  it('accepts a complete form and turns the year into a number', () => {
    const result = checkRecruitment({})
    expect(result).toEqual({ ok: true, data: { ...recruitment, birthYear: 2018 } })
  })

  it('requires the phone, unlike the contact form', () => {
    expect(errorsOf(checkRecruitment({ phone: '' })).phone).toBe('Chybí telefon.')
  })

  it('accepts „Nevím, poraďte" and rejects teams that are not offered', () => {
    expect(checkRecruitment({ team: '' }).ok).toBe(true)
    // Neutral wording: the contact form says „vy", the recruitment form „ty".
    expect(errorsOf(checkRecruitment({ team: 'muzi' })).team).toBe('Tým musí být jeden ze seznamu.')
  })

  it('checks the year of birth', () => {
    expect(errorsOf(checkRecruitment({ birthYear: '' })).birthYear).toBe('Chybí rok narození.')
    const fourDigits = 'Rok narození má mít čtyři číslice, například 2018.'
    expect(errorsOf(checkRecruitment({ birthYear: '18' })).birthYear).toBe(fourDigits)
    expect(errorsOf(checkRecruitment({ birthYear: '12.5.2018' })).birthYear).toBe(fourDigits)
    expect(errorsOf(checkRecruitment({ birthYear: '2024' })).birthYear).toBe(
      'Rok narození má být mezi 2007 a 2023.',
    )
    expect(errorsOf(checkRecruitment({ birthYear: '2006' })).birthYear).toBe(
      'Rok narození má být mezi 2007 a 2023.',
    )
    expect(checkRecruitment({ birthYear: ' 2023 ' }).ok).toBe(true)
  })

  it('lists the missing names of parent and child', () => {
    expect(errorsOf(checkRecruitment({ parentName: '', childName: '' }))).toEqual({
      parentName: 'Chybí jméno rodiče.',
      childName: 'Chybí jméno dítěte.',
    })
  })
})

describe('formValues', () => {
  it('reads strings and turns missing fields and files into empty strings', () => {
    const formData = new FormData()
    formData.set('name', 'Jana')
    formData.set('message', new File(['x'], 'x.txt'))
    expect(formValues(formData, CONTACT_FIELDS)).toEqual({
      name: 'Jana',
      email: '',
      phone: '',
      message: '',
    })
    expect(Object.keys(formValues(new FormData(), RECRUITMENT_FIELDS))).toEqual([
      ...RECRUITMENT_FIELDS,
    ])
  })
})
