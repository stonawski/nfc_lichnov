/**
 * Czech typography: a one-letter preposition or conjunction („v", „k", „s", „z", „o", „u",
 * „a", „i") never ends a line. It is tied to the next word with a no-break space.
 */
export function bindShortWords(text: string): string {
  return text.replace(/(?<=^|\s)([vkszouai])\s+/giu, '$1\u00a0')
}
