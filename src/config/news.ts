/**
 * Labels for `news.category`. The admin writes the category as free text (its placeholder
 * suggests "Klub, Muži, Mládež…"), so the same category can arrive in different spellings.
 * Known categories get one canonical label; anything else is shown as written.
 *
 * Values in Supabase on 2026-12-16: "Muži" and "Mládež". The other keys are the categories the
 * previous site offered as filters.
 */
const CATEGORY_LABELS: Record<string, string> = {
  muzi: 'Muži',
  mladez: 'Mládež',
  klub: 'Klub',
  zapasy: 'Zápasy',
  turnaje: 'Turnaje',
  rozhovory: 'Rozhovory',
}

/** Label for a post without a category. */
export const DEFAULT_NEWS_CATEGORY = 'Aktuality'

/** "Mládež", " mladez " and "MLÁDEŽ" all become the key "mladez". */
function categoryKey(category: string): string {
  return category.trim().toLocaleLowerCase('cs').normalize('NFD').replace(/\p{M}/gu, '')
}

/** Czech label for the chip of a post. */
export function newsCategoryLabel(category: string | null): string {
  const trimmed = category?.trim()
  if (!trimmed) return DEFAULT_NEWS_CATEGORY
  return CATEGORY_LABELS[categoryKey(trimmed)] ?? trimmed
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
