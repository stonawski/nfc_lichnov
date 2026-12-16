/** Czech noun forms for one, two to four, and zero or five and more: ['gól', 'góly', 'gólů']. */
export type PluralForms = readonly [one: string, few: string, many: string]

/** The noun form that goes with `count`: 1 gól, 2 až 4 góly, 0 and 5 or more gólů. */
export function pluralForm(count: number, [one, few, many]: PluralForms): string {
  if (count === 1) return one
  if (count >= 2 && count <= 4) return few
  return many
}

/** "3 góly", "12 zápasů" */
export function plural(count: number, forms: PluralForms): string {
  return `${count} ${pluralForm(count, forms)}`
}
