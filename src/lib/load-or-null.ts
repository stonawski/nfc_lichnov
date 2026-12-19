/**
 * Runs an optional page block's load: a failure is logged and becomes null, so the block shows
 * its error state and the rest of the page still renders (DESIGN.md v2, 7, Načítání, prázdný a
 * chybový stav).
 */
export async function loadOrNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load()
  } catch (error) {
    console.error(error)
    return null
  }
}
