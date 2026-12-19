/**
 * Field names and length limits of the public forms. Kept apart from the zod schemas
 * (`schema.ts`), so the client forms import them without bundling zod.
 */

export const LIMITS = {
  name: 100,
  email: 254,
  phone: 20,
  message: 3000,
  note: 1000,
} as const

/** In the order of the form on screen: the first invalid one gets the focus. */
export const CONTACT_FIELDS = ['name', 'email', 'phone', 'message'] as const
/** In the order of the form on screen: the first invalid one gets the focus. */
export const RECRUITMENT_FIELDS = [
  'childName',
  'birthYear',
  'team',
  'parentName',
  'email',
  'phone',
  'note',
] as const

export type ContactField = (typeof CONTACT_FIELDS)[number]
export type RecruitmentField = (typeof RECRUITMENT_FIELDS)[number]
