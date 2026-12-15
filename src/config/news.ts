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
