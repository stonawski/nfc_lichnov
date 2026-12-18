/**
 * Categories the admin offers in its select, in this order. The admin stores the label itself
 * in `news.category`.
 */
export const NEWS_CATEGORIES = [
  'Muži',
  'Mládež',
  'Klub',
  'Zápasy',
  'Turnaje',
  'Akce',
  'Rozhovory',
] as const

export type NewsCategoryOption = (typeof NEWS_CATEGORIES)[number]

/** Label for a post without a category. */
export const DEFAULT_NEWS_CATEGORY = 'Aktuality'

/** "Mládež", " mladez " and "MLÁDEŽ" all become the key "mladez". */
function categoryKey(category: string): string {
  return category.trim().toLocaleLowerCase('cs').normalize('NFD').replace(/\p{M}/gu, '')
}

/**
 * Labels for `news.category`. The previous admin took the category as free text (its
 * placeholder suggested "Klub, Muži, Mládež…"), so older posts can carry other spellings.
 * Known categories get one canonical label; anything else is shown as written.
 *
 * Values in Supabase on 2026-12-16: "Muži" and "Mládež".
 */
const CATEGORY_LABELS: Record<string, NewsCategoryOption> = Object.fromEntries(
  NEWS_CATEGORIES.map((label) => [categoryKey(label), label]),
)

/** Czech label for the chip of a post. */
export function newsCategoryLabel(category: string | null): string {
  const trimmed = category?.trim()
  if (!trimmed) return DEFAULT_NEWS_CATEGORY
  return CATEGORY_LABELS[categoryKey(trimmed)] ?? trimmed
}

/**
 * Option of the admin's category select for a stored value: "muzi" and "MUŽI" give "Muži".
 * Null for an empty value and for free text outside the list ("Ples 2027"): the editor then
 * picks a category.
 */
export function toNewsCategory(category: string | null): NewsCategoryOption | null {
  const trimmed = category?.trim()
  if (!trimmed) return null
  return CATEGORY_LABELS[categoryKey(trimmed)] ?? null
}

/** Whether `value` is one of the admin's categories, spelled exactly as in the list. */
export function isNewsCategory(value: string): value is NewsCategoryOption {
  return (NEWS_CATEGORIES as readonly string[]).includes(value)
}

/**
 * Value of a category in the `?kategorie=` filter: "Mládež" and " mladez " both give "mladez",
 * "Ples 2027" gives "ples-2027". Null for posts without a category: they have no filter.
 */
export function newsCategorySlug(category: string | null): string | null {
  const slug = categoryKey(category ?? '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || null
}

export type NewsCategory = {
  /** `?kategorie=` value. */
  slug: string
  label: string
  /** Every spelling of the category stored in `news.category`, for the database filter. */
  values: string[]
}

/**
 * Filter options from the `news.category` values of published posts, one per slug, by label.
 * The label comes from the first value of a slug, so pass the newest posts first.
 */
export function groupNewsCategories(values: (string | null)[]): NewsCategory[] {
  const bySlug = new Map<string, NewsCategory>()
  for (const value of values) {
    const slug = newsCategorySlug(value)
    if (!value || !slug) continue
    const known = bySlug.get(slug)
    if (!known) bySlug.set(slug, { slug, label: newsCategoryLabel(value), values: [value] })
    else if (!known.values.includes(value)) known.values.push(value)
  }
  return [...bySlug.values()].sort((a, b) => a.label.localeCompare(b.label, 'cs'))
}
