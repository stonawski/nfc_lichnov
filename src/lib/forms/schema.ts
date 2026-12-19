import { z } from 'zod'

import { birthYearRange, RECRUITMENT_TEAMS } from '@/config/recruitment'
import { LIMITS } from '@/lib/forms/fields'

/**
 * Validation of the public forms on /kontakt and /nabor. Messages are short Czech sentences
 * without „ty" or „vy", so both forms can share them. Nothing is stored: a valid form becomes an
 * e-mail to the club (`src/lib/forms/mail.ts`).
 */

/** Collapses whitespace in one-line fields, so no line break reaches a mail header. */
function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function tooLong(max: number): string {
  return `Nejvýš ${max.toLocaleString('cs-CZ')} znaků.`
}

function requiredLine(missing: string, max: number) {
  return z
    .string()
    .transform(oneLine)
    .pipe(z.string().min(1, missing).max(max, tooLong(max)))
}

function requiredText(missing: string, max: number) {
  return z.string().trim().min(1, missing).max(max, tooLong(max))
}

const email = z
  .string()
  .trim()
  .min(1, 'Chybí e-mail.')
  .max(LIMITS.email, tooLong(LIMITS.email))
  .pipe(z.email('E-mail nemá správný tvar, například jana.novakova@seznam.cz.'))

const PHONE = /^\+?\d{9,15}$/
/** The example number never breaks across lines (no-break spaces). */
const EXAMPLE_PHONE = ['604', '123', '456'].join(String.fromCharCode(160))
const BAD_PHONE = `Telefon nemá správný tvar, například ${EXAMPLE_PHONE}.`

/** Digits with optional spaces and a leading +; kept as typed, checked without the spaces. */
function phone(required: boolean) {
  return z
    .string()
    .transform(oneLine)
    .pipe(
      z
        .string()
        .max(LIMITS.phone, tooLong(LIMITS.phone))
        .refine((value) => !required || value.length > 0, 'Chybí telefon.')
        .refine((value) => value === '' || PHONE.test(value.replace(/[\s().-]/g, '')), BAD_PHONE),
    )
}

export const contactSchema = z.object({
  name: requiredLine('Chybí jméno.', LIMITS.name),
  email,
  phone: phone(false),
  message: requiredText('Chybí zpráva.', LIMITS.message),
})

export type ContactData = z.infer<typeof contactSchema>

function birthYear(now: Date) {
  const { min, max } = birthYearRange(now)
  return z
    .string()
    .trim()
    .min(1, 'Chybí rok narození.')
    .regex(/^\d{4}$/, 'Rok narození má mít čtyři číslice, například 2018.')
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(min, `Rok narození má být mezi ${min} a ${max}.`)
        .max(max, `Rok narození má být mezi ${min} a ${max}.`),
    )
}

const TEAM_SLUGS = RECRUITMENT_TEAMS.map((team) => team.slug)

/** Empty means „Nevím, poraďte". */
const team = z
  .string()
  .trim()
  .refine((value) => value === '' || TEAM_SLUGS.includes(value), 'Tým musí být jeden ze seznamu.')

export function recruitmentSchema(now: Date) {
  return z.object({
    parentName: requiredLine('Chybí jméno rodiče.', LIMITS.name),
    email,
    phone: phone(true),
    childName: requiredLine('Chybí jméno dítěte.', LIMITS.name),
    birthYear: birthYear(now),
    team,
    note: z.string().trim().max(LIMITS.note, tooLong(LIMITS.note)),
  })
}

export type RecruitmentData = z.infer<ReturnType<typeof recruitmentSchema>>

/** Form values as strings: missing fields and files become ''. */
export function formValues<F extends string>(
  formData: FormData,
  fields: readonly F[],
): Record<F, string> {
  const values = {} as Record<F, string>
  for (const field of fields) {
    const value = formData.get(field)
    values[field] = typeof value === 'string' ? value : ''
  }
  return values
}

export type Validation<D, F extends string> =
  { ok: true; data: D } | { ok: false; errors: Partial<Record<F, string>> }

/** Runs a schema and keeps the first message per field. */
export function validate<D, F extends string>(
  schema: z.ZodType<D>,
  values: Record<F, string>,
): Validation<D, F> {
  const result = schema.safeParse(values)
  if (result.success) return { ok: true, data: result.data }
  const errors: Partial<Record<F, string>> = {}
  for (const issue of result.error.issues) {
    const field = issue.path[0] as F | undefined
    if (field !== undefined && errors[field] === undefined) errors[field] = issue.message
  }
  return { ok: false, errors }
}
